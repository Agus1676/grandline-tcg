import React, { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Download,
  Upload,
  X,
  Check,
  Package,
  SlidersHorizontal,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { formatCurrencyArs, formatCurrencyUsd, slugify } from '../../lib/utils';
import { GameType, Product, ProductStatus, TcgCategory } from '../../types';
import { useToast } from '../../components/admin/ToastContext';

const GAME_OPTIONS: Array<{ value: GameType; label: string }> = [
  { value: 'pokemon', label: 'Pokémon' },
  { value: 'onepiece', label: 'One Piece' },
  { value: 'accessories', label: 'Accesorios' },
];

const TCG_CATEGORIES: Array<{ value: string; label: string }> = [
  { value: 'singles', label: 'Singles (Cartas Sueltas)' },
  { value: 'graded', label: 'Graduadas (PSA)' },
  { value: 'booster_box', label: 'Sellados (Boxes / ETB / Sobres)' },
  { value: 'accessories', label: 'Accesorios' },
  { value: 'preorder', label: 'Preventas' },
];

const BASE_CONDITIONS: Array<{ value: string; label: string }> = [
  { value: 'Sellado Nuevo', label: 'Sellado Nuevo' },
  { value: 'Near Mint (NM)', label: 'Near Mint (NM)' },
  { value: 'Mint', label: 'Mint' },
  { value: 'Lightly Played (LP)', label: 'Lightly Played (LP)' },
  { value: 'Moderately Played (MP)', label: 'Moderately Played (MP)' },
  { value: 'Heavily Played (HP)', label: 'Heavily Played (HP)' },
  { value: 'Damaged', label: 'Damaged' },
  { value: 'Graded PSA', label: 'Graded PSA' },
];

const PSA_GRADES = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

const FINISHES: Array<NonNullable<Product['finish']>> = ['Normal', 'Reverse Holo', 'Holo', 'Full Art'];

const LANGUAGES: Product['language'][] = ['Inglés', 'Japonés', 'Español', 'Multi'];

type ProductFormState = Omit<Product, 'id'>;

const EMPTY_FORM: ProductFormState = {
  sku: '',
  slug: '',
  name: '',
  game: 'pokemon',
  tcgCategory: 'singles',
  expansion: '',
  cardNumber: '',
  cardRarity: '',
  condition: 'Near Mint (NM)',
  finish: 'Normal',
  realPhotoUrl: '',
  language: 'Inglés',
  tagline: 'Importación oficial verificada',
  description: '',
  status: 'published',
  priceUsd: 0,
  costUsd: 0,
  compareAtPriceUsd: undefined,
  stock: 1,
  minStockAlert: 3,
  images: [
    {
      id: 'img-1',
      url: 'https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?auto=format&fit=crop&q=80&w=600',
      altText: 'Carta TCG',
      sortOrder: 1,
    },
  ],
  variants: [],
  isFeatured: false,
  isNewArrival: true,
  isBestSeller: false,
  isPreorder: false,
  releaseDate: '',
  hideWhenOutOfStock: false,
  rating: 5.0,
  reviewCount: 0,
};

export function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct, bulkUpdatePrices } = useStore();
  const { usdToArs, settings: exchangeSettings } = useExchangeRate();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [gameFilter, setGameFilter] = useState<'all' | GameType>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [inlineEdit, setInlineEdit] = useState<{ id: string; field: 'priceUsd' | 'stock'; value: string } | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [apiSearchTerm, setApiSearchTerm] = useState('');
  const [apiLoading, setApiLoading] = useState(false);

  const compressToWebp = (file: File, target: 'main' | 'real') => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const webpDataUrl = canvas.toDataURL('image/webp', 0.85);
        if (target === 'main') {
          setImageUrlInput(webpDataUrl);
        } else {
          setForm((prev) => ({ ...prev, realPhotoUrl: webpDataUrl }));
        }
        showToast('Imagen comprimida a WebP', { type: 'success' });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleAutocompletePokemonApi = async () => {
    const q = (apiSearchTerm || form.name).trim();
    if (!q) {
      showToast('Escribí el nombre o número de carta para buscar', { type: 'warning' });
      return;
    }
    setApiLoading(true);
    try {
      const res = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:"${encodeURIComponent(q)}"&pageSize=1`);
      if (!res.ok) throw new Error('API error');
      const json = await res.json();
      const card = json.data?.[0];
      if (!card) {
        showToast('No se encontró carta en Pokémon TCG API', { type: 'warning' });
        return;
      }
      const marketUsd =
        card.tcgplayer?.prices?.holofoil?.market ||
        card.tcgplayer?.prices?.normal?.market ||
        card.cardmarket?.prices?.averageSellPrice ||
        form.priceUsd;
      setForm((prev) => ({
        ...prev,
        name: `${card.name} #${card.number}/${card.set?.printedTotal || ''}`,
        expansion: card.set?.name || prev.expansion,
        cardNumber: `#${card.number}/${card.set?.printedTotal || ''}`,
        cardRarity: card.rarity || prev.cardRarity,
        priceUsd: marketUsd ? Number(Number(marketUsd).toFixed(2)) : prev.priceUsd,
      }));
      if (card.images?.large || card.images?.small) {
        setImageUrlInput(card.images.large || card.images.small);
      }
      showToast('Carta autocompletada desde Pokémon TCG API', { type: 'success', description: card.name });
    } catch {
      showToast('No se pudo consultar Pokémon TCG API', { type: 'error' });
    } finally {
      setApiLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (gameFilter !== 'all' && p.game !== gameFilter) return false;
      if (stockFilter === 'low' && p.stock > (p.minStockAlert ?? 3)) return false;
      if (stockFilter === 'out' && p.stock > 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        p.expansion.toLowerCase().includes(q) ||
        (p.cardNumber || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, gameFilter, stockFilter]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length && filtered.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((p) => p.id));
    }
  };

  const commitInlineEdit = () => {
    if (!inlineEdit) return;
    const num = Number(inlineEdit.value);
    if (!Number.isNaN(num) && num >= 0) {
      updateProduct(
        inlineEdit.id,
        inlineEdit.field === 'priceUsd' ? { priceUsd: num } : { stock: Math.round(num) },
        inlineEdit.field === 'stock' ? 'ajuste_admin' : undefined
      );
      showToast('Producto actualizado inline', { type: 'success' });
    }
    setInlineEdit(null);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sku: `GL-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setImageUrlInput(EMPTY_FORM.images[0]?.url || '');
    setDrawerOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    const { id: _id, ...rest } = p;
    setForm({ ...rest });
    setImageUrlInput(p.images[0]?.url || '');
    setDrawerOpen(true);
  };

  const handleSaveDrawer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('El nombre del producto es obligatorio', { type: 'warning' });
      return;
    }
    const firstImg = imageUrlInput.trim()
      ? [{ id: form.images[0]?.id || 'img-1', url: imageUrlInput.trim(), altText: form.name, sortOrder: 1 }, ...form.images.slice(1)]
      : form.images;

    const syncedVariants =
      Array.isArray(form.variants) && form.variants.length > 0
        ? form.variants.map((v, idx) =>
            idx === 0
              ? {
                  ...v,
                  priceUsd: form.priceUsd,
                  compareAtPriceUsd: form.compareAtPriceUsd,
                  stock: form.stock,
                  condition: form.condition,
                  language: form.language,
                }
              : v
          )
        : [
            {
              id: `var-${Date.now()}`,
              productId: editingId || '',
              sku: form.sku || '',
              title: form.condition,
              condition: form.condition,
              language: form.language,
              priceUsd: form.priceUsd,
              compareAtPriceUsd: form.compareAtPriceUsd,
              stock: form.stock,
              isDefault: true,
            },
          ];

    const payload: ProductFormState = {
      ...form,
      slug: form.slug.trim() || slugify(form.name),
      images: firstImg,
      variants: syncedVariants,
    };

    if (editingId) {
      updateProduct(editingId, payload, 'ajuste_admin');
      showToast('Producto actualizado', { type: 'success', description: payload.name });
    } else {
      addProduct(payload);
      showToast('Producto creado', { type: 'success', description: payload.name });
    }
    setDrawerOpen(false);
  };

  const handleBulkAction = (action: 'publish' | 'draft' | 'plus10' | 'delete') => {
    if (selectedIds.length === 0) return;
    if (action === 'plus10') {
      bulkUpdatePrices({
        scope: 'selected',
        selectedIds,
        mode: 'percent',
        amount: 10,
        roundArsTo: 100,
        blueRate: exchangeSettings.blueRate,
      });
      showToast(`+10% aplicado a ${selectedIds.length} productos`, { type: 'success' });
    } else if (action === 'publish' || action === 'draft') {
      const nextStatus: ProductStatus = action === 'publish' ? 'published' : 'draft';
      selectedIds.forEach((id) => updateProduct(id, { status: nextStatus }));
      showToast(`${selectedIds.length} productos ${action === 'publish' ? 'publicados' : 'pausados'}`, { type: 'info' });
    } else if (action === 'delete') {
      selectedIds.forEach((id) => deleteProduct(id));
      showToast(`${selectedIds.length} productos eliminados`, { type: 'warning' });
      setSelectedIds([]);
    }
  };

  const handleExportCsv = () => {
    const headers = ['sku', 'name', 'game', 'tcgCategory', 'expansion', 'condition', 'language', 'priceUsd', 'costUsd', 'stock', 'status'];
    const rows = products.map((p) =>
      [
        p.sku || '',
        `"${p.name.replace(/"/g, '""')}"`,
        p.game,
        p.tcgCategory,
        `"${p.expansion.replace(/"/g, '""')}"`,
        p.condition,
        p.language,
        p.priceUsd,
        p.costUsd ?? 0,
        p.stock,
        p.status,
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grandline-catalogo-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Catálogo exportado en CSV', { type: 'success' });
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) {
        showToast('El CSV está vacío o sin filas de datos', { type: 'error' });
        return;
      }
      let imported = 0;
      lines.slice(1).forEach((line) => {
        const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        const [sku, name, game, tcgCategory, expansion, condition, language, priceUsdStr, costUsdStr, stockStr] = cols;
        if (!name) return;
        addProduct({
          ...EMPTY_FORM,
          sku: sku || `IMP-${Math.floor(1000 + Math.random() * 9000)}`,
          slug: slugify(name),
          name,
          game: (GAME_OPTIONS.some((g) => g.value === game) ? game : 'pokemon') as GameType,
          tcgCategory: (TCG_CATEGORIES.some((c) => c.value === tcgCategory) ? tcgCategory : 'singles') as TcgCategory,
          expansion: expansion || 'Importado CSV',
          condition: (BASE_CONDITIONS.some((c) => c.value === condition) || /^Graded PSA/i.test(condition)
            ? condition
            : 'Near Mint (NM)') as Product['condition'],
          language: (LANGUAGES.includes(language as Product['language']) ? language : 'Inglés') as Product['language'],
          priceUsd: Number(priceUsdStr) || 10,
          costUsd: Number(costUsdStr) || 6,
          stock: Number(stockStr) || 1,
          status: 'published',
        });
        imported += 1;
      });
      showToast(`Importación CSV completada`, { type: 'success', description: `${imported} cartas agregadas al catálogo.` });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const marginPct =
    form.priceUsd > 0 && form.costUsd !== undefined
      ? (((form.priceUsd - form.costUsd) / form.priceUsd) * 100).toFixed(1)
      : '—';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Productos, Cartas TCG & Stock</h1>
          <p className="adm-page-sub">
            Doble clic en Precio USD o Stock para editar inline. Gestión completa de rarezas, costos privados y CSV.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <input ref={fileInputRef} type="file" accept=".csv" onChange={handleImportCsv} style={{ display: 'none' }} />
          <button type="button" onClick={() => fileInputRef.current?.click()} className="adm-btn adm-btn-secondary">
            <Upload size={14} /> Importar CSV
          </button>
          <button type="button" onClick={handleExportCsv} className="adm-btn adm-btn-secondary">
            <Download size={14} /> Exportar CSV
          </button>
          <button type="button" onClick={openCreate} className="adm-btn adm-btn-accent">
            <Plus size={15} /> Nueva Carta / Producto
          </button>
        </div>
      </div>

      <div className="adm-card adm-card-pad" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--adm-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, SKU, expansión o número..."
            aria-label="Filtrar productos"
            className="adm-input"
            style={{ paddingLeft: 32 }}
          />
        </div>

        <select
          aria-label="Filtrar por juego"
          value={gameFilter}
          onChange={(e) => setGameFilter(e.target.value as 'all' | GameType)}
          className="adm-select"
          style={{ width: 170 }}
        >
          <option value="all">Todos los juegos</option>
          {GAME_OPTIONS.map((g) => (
            <option key={g.value} value={g.value}>{g.label}</option>
          ))}
        </select>

        <select
          aria-label="Filtrar por stock"
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as 'all' | 'low' | 'out')}
          className="adm-select"
          style={{ width: 170 }}
        >
          <option value="all">Todo el stock</option>
          <option value="low">Stock crítico</option>
          <option value="out">Sin stock (0)</option>
        </select>
      </div>

      <div className="adm-card" style={{ overflow: 'hidden' }}>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input
                    type="checkbox"
                    aria-label="Seleccionar todos"
                    checked={selectedIds.length === filtered.length && filtered.length > 0}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th>Carta / Producto</th>
                <th>Juego & Set</th>
                <th>Precio USD</th>
                <th>ARS (Blue)</th>
                <th>Costo / Margen</th>
                <th>Stock</th>
                <th>Estado</th>
                <th style={{ textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 36, color: 'var(--adm-muted)' }}>
                    <Package size={24} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                    No hay productos que coincidan con el filtro.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const isEditingPrice = inlineEdit?.id === p.id && inlineEdit.field === 'priceUsd';
                  const isEditingStock = inlineEdit?.id === p.id && inlineEdit.field === 'stock';
                  const cost = p.costUsd ?? 0;
                  const margin = p.priceUsd > 0 ? Math.round(((p.priceUsd - cost) / p.priceUsd) * 100) : 0;
                  const isLow = p.stock <= (p.minStockAlert ?? 3);

                  return (
                    <tr key={p.id}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Seleccionar ${p.name}`}
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleSelect(p.id)}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={p.images[0]?.url || ''}
                            alt=""
                            style={{ width: 38, height: 38, borderRadius: 7, objectFit: 'cover', border: '1px solid var(--adm-border)' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                            <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>
                              {p.sku || 'SIN-SKU'} • {p.condition} • {p.language}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 12 }}>{p.game}</div>
                        <div style={{ fontSize: 11, color: 'var(--adm-muted)' }}>{p.expansion}</div>
                      </td>
                      <td
                        className="adm-num"
                        onDoubleClick={() => setInlineEdit({ id: p.id, field: 'priceUsd', value: String(p.priceUsd) })}
                        title="Doble clic para editar USD"
                        style={{ cursor: 'pointer', fontWeight: 700 }}
                      >
                        {isEditingPrice ? (
                          <input
                            type="number"
                            autoFocus
                            value={inlineEdit.value}
                            onChange={(e) => setInlineEdit({ ...inlineEdit, value: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && commitInlineEdit()}
                            onBlur={commitInlineEdit}
                            className="adm-input adm-input-sm adm-num"
                            style={{ width: 76 }}
                          />
                        ) : (
                          <div>
                            <span>{formatCurrencyUsd(p.priceUsd)}</span>
                            {p.compareAtPriceUsd && p.compareAtPriceUsd > p.priceUsd && (
                              <div style={{ fontSize: 11, color: '#DC2626', fontWeight: 700 }}>
                                <span style={{ color: 'var(--adm-muted)', textDecoration: 'line-through', fontWeight: 500, marginRight: 4 }}>
                                  {formatCurrencyUsd(p.compareAtPriceUsd)}
                                </span>
                                -{Math.round(((p.compareAtPriceUsd - p.priceUsd) / p.compareAtPriceUsd) * 100)}%
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="adm-num" style={{ fontWeight: 600 }}>{formatCurrencyArs(usdToArs(p.priceUsd))}</td>
                      <td className="adm-num" style={{ fontSize: 12 }}>
                        <div>Costo: {formatCurrencyUsd(cost)}</div>
                        <div style={{ color: margin >= 25 ? '#059669' : '#D97706', fontWeight: 700 }}>{margin}% margen</div>
                      </td>
                      <td
                        className="adm-num"
                        onDoubleClick={() => setInlineEdit({ id: p.id, field: 'stock', value: String(p.stock) })}
                        title="Doble clic para editar stock"
                        style={{ cursor: 'pointer' }}
                      >
                        {isEditingStock ? (
                          <input
                            type="number"
                            autoFocus
                            value={inlineEdit.value}
                            onChange={(e) => setInlineEdit({ ...inlineEdit, value: e.target.value })}
                            onKeyDown={(e) => e.key === 'Enter' && commitInlineEdit()}
                            onBlur={commitInlineEdit}
                            className="adm-input adm-input-sm adm-num"
                            style={{ width: 64 }}
                          />
                        ) : (
                          <span className={`adm-badge ${p.stock === 0 ? 'adm-badge-danger' : isLow ? 'adm-badge-warning' : 'adm-badge-success'}`}>
                            {p.stock} u.
                          </span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() =>
                            updateProduct(p.id, { status: p.status === 'published' ? 'draft' : 'published' })
                          }
                          className={`adm-badge ${p.status === 'published' ? 'adm-badge-success' : 'adm-badge-neutral'}`}
                        >
                          {p.status === 'published' ? 'Activo' : 'Borrador'}
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            aria-label={`Editar ${p.name}`}
                            className="adm-btn adm-btn-secondary adm-btn-sm"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(p.id);
                              showToast('Producto eliminado', { type: 'warning', description: p.name });
                            }}
                            aria-label={`Eliminar ${p.name}`}
                            className="adm-btn adm-btn-danger-soft adm-btn-sm"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="adm-bulk-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <SlidersHorizontal size={15} />
            <span className="adm-num">{selectedIds.length} seleccionados</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" onClick={() => handleBulkAction('plus10')} className="adm-btn adm-btn-secondary adm-btn-sm">
              +10% Precio USD
            </button>
            <button type="button" onClick={() => handleBulkAction('publish')} className="adm-btn adm-btn-secondary adm-btn-sm">
              Publicar
            </button>
            <button type="button" onClick={() => handleBulkAction('draft')} className="adm-btn adm-btn-secondary adm-btn-sm">
              Pausar
            </button>
            <button type="button" onClick={() => handleBulkAction('delete')} className="adm-btn adm-btn-accent adm-btn-sm">
              Eliminar
            </button>
            <button type="button" onClick={() => setSelectedIds([])} className="adm-btn adm-btn-ghost adm-btn-sm" style={{ color: '#CBD5E1' }}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {drawerOpen && (
        <div className="adm-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <form className="adm-drawer" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveDrawer}>
            <div className="adm-drawer-header">
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>
                  {editingId ? 'Editar Carta / Producto' : 'Nueva Carta / Producto'}
                </h2>
                <p style={{ fontSize: 11.5, color: 'var(--adm-muted)' }}>
                  Completá los atributos TCG, costos privados y etiquetas de visibilidad.
                </p>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Cerrar panel" className="adm-btn-ghost" style={{ padding: 6, borderRadius: 6 }}>
                <X size={18} />
              </button>
            </div>

            <div className="adm-drawer-body">
              <div style={{ padding: 10, borderRadius: 9, background: 'var(--adm-surface-2)', border: '1px solid var(--adm-border)', display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="text"
                  value={apiSearchTerm}
                  onChange={(e) => setApiSearchTerm(e.target.value)}
                  placeholder="Autocompletar desde Pokémon TCG API (ej: Charizard ex)"
                  aria-label="Buscar carta en API TCG"
                  className="adm-input adm-input-sm"
                />
                <button type="button" onClick={handleAutocompletePokemonApi} disabled={apiLoading} className="adm-btn adm-btn-primary adm-btn-sm">
                  {apiLoading ? 'Buscando...' : 'Autocompletar API'}
                </button>
              </div>

              <div className="adm-field">
                <label htmlFor="p-name" className="adm-label">Título del Producto / Carta *</label>
                <input id="p-name" type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="adm-input" />
              </div>

              <div className="adm-grid-2">
                <div className="adm-field">
                  <label htmlFor="p-sku" className="adm-label">SKU / Código único</label>
                  <input id="p-sku" type="text" value={form.sku || ''} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="adm-input" />
                </div>
                <div className="adm-field">
                  <label htmlFor="p-slug" className="adm-label">Slug SEO</label>
                  <input id="p-slug" type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-generado" className="adm-input" />
                </div>
              </div>

              <div className="adm-grid-2">
                <div className="adm-field">
                  <label htmlFor="p-game" className="adm-label">Juego</label>
                  <select id="p-game" value={form.game} onChange={(e) => setForm({ ...form, game: e.target.value as GameType })} className="adm-select">
                    {GAME_OPTIONS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                  </select>
                </div>
                <div className="adm-field">
                  <label htmlFor="p-cat" className="adm-label">Categoría</label>
                  <select
                    id="p-cat"
                    value={
                      form.tcgCategory === 'singles' && /^Graded PSA/i.test(form.condition || '')
                        ? 'graded'
                        : form.tcgCategory === 'etb' || form.tcgCategory === 'packs' || form.tcgCategory === 'special_collection'
                          ? 'booster_box'
                          : form.tcgCategory
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'graded') {
                        setForm({
                          ...form,
                          tcgCategory: 'singles',
                          condition: /^Graded PSA/i.test(form.condition || '') ? form.condition : 'Graded PSA 10',
                        });
                      } else if (val === 'preorder') {
                        setForm({ ...form, tcgCategory: 'preorder', isPreorder: true });
                      } else {
                        setForm({
                          ...form,
                          tcgCategory: val as TcgCategory,
                          condition: val === 'singles' && /^Graded PSA/i.test(form.condition || '') ? 'Near Mint (NM)' : form.condition,
                        });
                      }
                    }}
                    className="adm-select"
                  >
                    {TCG_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="adm-grid-3">
                <div className="adm-field">
                  <label htmlFor="p-exp" className="adm-label">Expansión / Set</label>
                  <input id="p-exp" type="text" value={form.expansion} onChange={(e) => setForm({ ...form, expansion: e.target.value })} className="adm-input" />
                </div>
                <div className="adm-field">
                  <label htmlFor="p-num" className="adm-label">N° de Carta</label>
                  <input id="p-num" type="text" placeholder="#199/165" value={form.cardNumber || ''} onChange={(e) => setForm({ ...form, cardNumber: e.target.value })} className="adm-input" />
                </div>
                <div className="adm-field">
                  <label htmlFor="p-rar" className="adm-label">Rareza</label>
                  <input id="p-rar" type="text" placeholder="SIR / Secret / Ultra" value={form.cardRarity || ''} onChange={(e) => setForm({ ...form, cardRarity: e.target.value })} className="adm-input" />
                </div>
              </div>

              <div className="adm-grid-3">
                <div className="adm-field">
                  <label htmlFor="p-cond" className="adm-label">Condición / Grading</label>
                  <select
                    id="p-cond"
                    value={/^Graded PSA/i.test(form.condition || '') ? 'Graded PSA' : form.condition}
                    onChange={(e) => {
                      const v = e.target.value;
                      setForm({
                        ...form,
                        condition: (v === 'Graded PSA' ? 'Graded PSA 10' : v) as Product['condition'],
                      });
                    }}
                    className="adm-select"
                  >
                    {BASE_CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                {/^Graded PSA/i.test(form.condition || '') ? (
                  <div className="adm-field">
                    <label htmlFor="p-psa-grade" className="adm-label">Grado PSA (1 a 10)</label>
                    <select
                      id="p-psa-grade"
                      value={Number(String(form.condition || '').replace(/^Graded PSA\s*/i, '')) || 10}
                      onChange={(e) => setForm({ ...form, condition: `Graded PSA ${e.target.value}` as Product['condition'] })}
                      className="adm-select"
                    >
                      {PSA_GRADES.map((g) => (
                        <option key={g} value={g}>PSA {g}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="adm-field">
                    <label htmlFor="p-finish" className="adm-label">Acabado (Finish)</label>
                    <select id="p-finish" value={form.finish || 'Normal'} onChange={(e) => setForm({ ...form, finish: e.target.value as Product['finish'] })} className="adm-select">
                      {FINISHES.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                )}
                <div className="adm-field">
                  <label htmlFor="p-lang" className="adm-label">Idioma</label>
                  <select id="p-lang" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value as Product['language'] })} className="adm-select">
                    {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>

              {(() => {
                const activeDiscountPct =
                  form.compareAtPriceUsd && form.compareAtPriceUsd > form.priceUsd
                    ? Math.round(((form.compareAtPriceUsd - form.priceUsd) / form.compareAtPriceUsd) * 100)
                    : 0;
                const handleDiscountPctChange = (raw: string) => {
                  const pct = Math.max(0, Math.min(95, Number(raw) || 0));
                  const basePrice =
                    form.compareAtPriceUsd && form.compareAtPriceUsd > form.priceUsd
                      ? form.compareAtPriceUsd
                      : form.priceUsd;
                  if (pct <= 0) {
                    setForm({ ...form, priceUsd: basePrice, compareAtPriceUsd: undefined });
                    return;
                  }
                  if (basePrice > 0) {
                    setForm({
                      ...form,
                      compareAtPriceUsd: basePrice,
                      priceUsd: Number((basePrice * (1 - pct / 100)).toFixed(2)),
                    });
                  }
                };
                return (
                  <>
                    <div className="adm-grid-2">
                      <div className="adm-field">
                        <label htmlFor="p-usd" className="adm-label">Precio Venta (USD) *</label>
                        <input id="p-usd" type="number" step="0.5" required value={form.priceUsd} onChange={(e) => setForm({ ...form, priceUsd: Number(e.target.value) })} className="adm-input adm-num" />
                      </div>
                      <div className="adm-field">
                        <label htmlFor="p-disc" className="adm-label">Descuento Individual (%)</label>
                        <input
                          id="p-disc"
                          type="number"
                          min="0"
                          max="95"
                          step="1"
                          placeholder="Ej: 15"
                          value={activeDiscountPct || ''}
                          onChange={(e) => handleDiscountPctChange(e.target.value)}
                          className="adm-input adm-num"
                        />
                      </div>
                    </div>
                    <div className="adm-grid-2">
                      <div className="adm-field">
                        <label htmlFor="p-comp" className="adm-label">Precio Tachado / Antes (USD)</label>
                        <input
                          id="p-comp"
                          type="number"
                          step="0.5"
                          placeholder="Opcional (ej: 120)"
                          value={form.compareAtPriceUsd ?? ''}
                          onChange={(e) => setForm({ ...form, compareAtPriceUsd: e.target.value ? Number(e.target.value) : undefined })}
                          className="adm-input adm-num"
                        />
                      </div>
                      <div className="adm-field">
                        <label htmlFor="p-cost" className="adm-label">Costo Privado (USD)</label>
                        <input id="p-cost" type="number" step="0.5" value={form.costUsd ?? 0} onChange={(e) => setForm({ ...form, costUsd: Number(e.target.value) })} className="adm-input adm-num" />
                      </div>
                    </div>

                    <div style={{ padding: '8px 12px', borderRadius: 8, background: 'var(--adm-surface-2)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 12 }}>
                      <span>Precio ARS calculado: <strong className="adm-num">{formatCurrencyArs(usdToArs(form.priceUsd || 0))}</strong></span>
                      {activeDiscountPct > 0 && (
                        <span style={{ color: '#DC2626', fontWeight: 700 }}>
                          Oferta activa: -{activeDiscountPct}% OFF (antes {formatCurrencyUsd(form.compareAtPriceUsd || 0)})
                        </span>
                      )}
                      <span>Margen bruto: <strong className="adm-num">{marginPct}%</strong></span>
                    </div>
                  </>
                );
              })()}

              <div className="adm-grid-2">
                <div className="adm-field">
                  <label htmlFor="p-stock" className="adm-label">Stock Actual</label>
                  <input id="p-stock" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="adm-input adm-num" />
                </div>
                <div className="adm-field">
                  <label htmlFor="p-min" className="adm-label">Alerta Stock Mínimo</label>
                  <input id="p-min" type="number" min="0" value={form.minStockAlert ?? 3} onChange={(e) => setForm({ ...form, minStockAlert: Number(e.target.value) })} className="adm-input adm-num" />
                </div>
              </div>

              <div className="adm-grid-2">
                <div className="adm-field">
                  <label htmlFor="p-img" className="adm-label">Imagen Principal (URL o WebP Drag & Drop)</label>
                  <input id="p-img" type="text" value={imageUrlInput} onChange={(e) => setImageUrlInput(e.target.value)} className="adm-input" />
                  <input
                    type="file"
                    accept="image/*"
                    aria-label="Subir foto principal y comprimir a WebP"
                    onChange={(e) => e.target.files?.[0] && compressToWebp(e.target.files[0], 'main')}
                    style={{ fontSize: 11, marginTop: 4 }}
                  />
                </div>
                <div className="adm-field">
                  <label htmlFor="p-realimg" className="adm-label">Foto Real (Bordes / Centrado Single)</label>
                  <input id="p-realimg" type="text" value={form.realPhotoUrl || ''} onChange={(e) => setForm({ ...form, realPhotoUrl: e.target.value })} placeholder="Opcional para singles" className="adm-input" />
                  <input
                    type="file"
                    accept="image/*"
                    aria-label="Subir foto real y comprimir a WebP"
                    onChange={(e) => e.target.files?.[0] && compressToWebp(e.target.files[0], 'real')}
                    style={{ fontSize: 11, marginTop: 4 }}
                  />
                </div>
              </div>

              <div className="adm-field">
                <label htmlFor="p-desc" className="adm-label">Descripción</label>
                <textarea id="p-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="adm-textarea" />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, paddingTop: 4 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.status === 'published'}
                    onChange={(e) => setForm({ ...form, status: e.target.checked ? 'published' : 'draft' })}
                  />
                  <span>Publicado en tienda</span>
                </label>
                {(
                  [
                    ['isFeatured', 'Destacado en Home'],
                    ['isNewArrival', 'Etiqueta Nuevo'],
                    ['isBestSeller', 'Más Vendido'],
                    ['isPreorder', 'Es Preventa'],
                    ['hideWhenOutOfStock', 'Ocultar si stock = 0'],
                  ] as Array<[keyof ProductFormState, string]>
                ).map(([key, label]) => (
                  <label key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(form[key])}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="adm-drawer-footer">
              <button type="button" onClick={() => setDrawerOpen(false)} className="adm-btn adm-btn-secondary">Cancelar</button>
              <button type="submit" className="adm-btn adm-btn-accent">
                <Check size={15} /> {editingId ? 'Guardar Cambios' : 'Crear Producto'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
