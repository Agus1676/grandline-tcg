import crypto from 'node:crypto';

export async function logAudit(sql, { user, ip, userAgent, action, entityType, entityId, oldValue, newValue }) {
  try {
    await sql`
      INSERT INTO gl_audit_logs (id, user_id, user_email, ip, action, entity_type, entity_id, old_value, new_value)
      VALUES (
        ${`aud-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`},
        ${user?.id ?? null},
        ${user?.email ?? null},
        ${ip ?? null},
        ${action},
        ${entityType},
        ${entityId ?? null},
        ${oldValue !== undefined ? JSON.stringify(oldValue) : null}::jsonb,
        ${newValue !== undefined ? JSON.stringify({ ...((typeof newValue === 'object' && newValue) || { value: newValue }), ...(userAgent ? { userAgent } : {}) }) : null}::jsonb
      )
    `;
  } catch (err) {
    console.warn('Audit log write failed:', err.message);
  }
}
