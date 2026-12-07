import { z } from 'zod';
import { withAuth } from '../_lib/authMiddleware.js';
import { logAudit } from '../_lib/auditLogger.js';

const bulkSchema = z.object({
  action: z.enum(['dry_run', 'apply', 'rollback']),
  historyId: z.string().optional(),
  game: z.string().optional(),
  tcgCategory: z.string().optional(),
  expansion: z.string().optional(),
  rarity: z.string().optional(),
  selectedIds: z.array(z.string()).optional(),
  mode: z.enum(['percent', 'fixed_usd']).optional().default('percent'),
  amount: z.number().optional().default(0),
  roundArsTo: z.union([z.literal(0), z.literal(100), z.literal(500)]).optional().default(100),
});

export default withAuth(
  async (req, res, { sql, session, ip }) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const parsed = bulkSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Parámetros inválidos', details: parsed.error.flatten() });
    }

    const input = parsed.data;

    if (input.action === 'rollback') {
      if (!input.historyId) return res.status(400).json({ error: 'historyId requerido' });
      const rows = await sql`SELECT * FROM gl_price_history WHERE id = ${input.historyId} AND rolled_back = FALSE LIMIT 1`;
      if (rows.length === 0) return res.status(404).json({ error: 'Lote no encontrado o ya revertido' });

      const prevPrices = rows[0].previous_prices || {};
      for (const [prodId, snap] of Object.entries(prevPrices)) {
        await sql`
          UPDATE gl_products
          SET price_usd = ${Number(snap.priceUsd)}, updated_at = NOW()
          WHERE id = ${prodId}
        `;
      }
      await sql`UPDATE gl_price_history SET rolled_back = TRUE WHERE id = ${input.historyId}`;

      await logAudit(sql, {
        user: session.user,
        ip,
        action: 'BULK_PRICE_ROLLBACK',
        entityType: 'pricing',
        entityId: input.historyId,
      });

      return res.status(200).json({ ok: true, rolledBack: true });
    }

    const [products, settingsRows] = await Promise.all([
      sql`SELECT id, name, game, tcg_category, expansion, card_rarity, price_usd, compare_at_price_usd, variants FROM gl_products`,
      sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`,
    ]);

    const blueRate = Number(settingsRows[0]?.settings?.exchangeRate?.blueRate || 1700);

    const matched = products.filter((p) => {
      if (input.selectedIds?.length && !input.selectedIds.includes(p.id)) return false;
      if (input.game && input.game !== 'all' && p.game !== input.game) return false;
      if (input.tcgCategory && input.tcgCategory !== 'all' && p.tcg_category !== input.tcgCategory) return false;
      if (input.expansion && !String(p.expansion || '').toLowerCase().includes(input.expansion.toLowerCase())) return false;
      if (input.rarity && !String(p.card_rarity || '').toLowerCase().includes(input.rarity.toLowerCase())) return false;
      return true;
    });

    const preview = matched.map((p) => {
      const oldUsd = Number(p.price_usd);
      let newUsd =
        input.mode === 'percent'
          ? oldUsd * (1 + input.amount / 100)
          : oldUsd + input.amount;
      newUsd = Math.max(0.5, Math.round(newUsd * 100) / 100);

      let newArs = Math.round(newUsd * blueRate);
      if (input.roundArsTo > 0) {
        newArs = Math.round(newArs / input.roundArsTo) * input.roundArsTo;
        newUsd = Math.max(0.5, Math.round((newArs / blueRate) * 100) / 100);
      }

      return {
        id: p.id,
        name: p.name,
        game: p.game,
        expansion: p.expansion,
        oldUsd,
        newUsd,
        oldArs: Math.round(oldUsd * blueRate),
        newArs,
        variants: Array.isArray(p.variants) ? p.variants : [],
        compareAtPriceUsd: p.compare_at_price_usd,
      };
    });

    if (input.action === 'dry_run') {
      return res.status(200).json({
        ok: true,
        dryRun: true,
        affectedCount: preview.length,
        blueRate,
        preview: preview.map(({ variants: _v, ...rest }) => rest),
      });
    }

    // Apply
    const previousPrices = {};
    for (const item of preview) {
      previousPrices[item.id] = { priceUsd: item.oldUsd, compareAtPriceUsd: item.compareAtPriceUsd ?? undefined };
      const updatedVariants = item.variants.map((v, idx) => (idx === 0 ? { ...v, priceUsd: item.newUsd } : v));
      await sql`
        UPDATE gl_products
        SET price_usd = ${item.newUsd}, variants = ${JSON.stringify(updatedVariants)}::jsonb, updated_at = NOW()
        WHERE id = ${item.id}
      `;
    }

    const historyId = `ph-${Date.now()}`;
    const opLabel = input.mode === 'percent' ? `${input.amount > 0 ? '+' : ''}${input.amount}%` : `${input.amount > 0 ? '+' : ''}${input.amount} USD`;
    const description = `${opLabel} (${preview.length} prod.)`;

    await sql`
      INSERT INTO gl_price_history (id, description, affected_count, previous_prices, rolled_back)
      VALUES (${historyId}, ${description}, ${preview.length}, ${JSON.stringify(previousPrices)}::jsonb, FALSE)
    `;

    await logAudit(sql, {
      user: session.user,
      ip,
      action: 'BULK_PRICE_APPLY',
      entityType: 'pricing',
      entityId: historyId,
      newValue: { description, affectedCount: preview.length },
    });

    return res.status(200).json({
      ok: true,
      historyId,
      description,
      affectedCount: preview.length,
    });
  },
  { requiredRoles: ['admin_total'] }
);
