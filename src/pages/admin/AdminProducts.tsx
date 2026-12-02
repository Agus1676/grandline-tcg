import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import { Plus, Search, Edit, Trash2, X } from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd, slugify } from '../../lib/utils';
import { Product, GameType, TcgCategory } from '../../types';

export const AdminProducts: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const { usdToArs, settings: exchangeSettings } = useExchangeRate();

  const [search, setSearch] = useState('');
  const [filterGame, setFilterGame] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    game: 'pokemon' as GameType,
    tcgCategory: 'booster_box' as TcgCategory,
    expansion: '',
    cardRarity: '',
    cardNumber: '',
    language: 'Japonés' as 'Japonés' | 'Inglés' | 'Español' | 'Multi',
    condition: 'Sellado Nuevo' as 'Sellado Nuevo' | 'Near Mint (NM)' | 'Mint' | 'Lightly Played (LP)',
    tagline: '',
    description: '',
    priceUsd: 120,
    compareAtPriceUsd: 0,
    stock: 5,
    imageUrl: '',
    isFeatured: true,
    isBestSeller: false,
    isPreorder: false,
  });

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      game: 'pokemon',
      tcgCategory: 'booster_box',
      expansion: 'Pokémon 151',
      cardRarity: '',
      cardNumber: '',
      language: 'Japonés',
      condition: 'Sellado Nuevo',
      tagline: 'Producto oficial importado sellado de fábrica.',
      description: 'Original de fábrica con garantía de autenticidad.',
      priceUsd: 120,
      compareAtPriceUsd: 0,
      stock: 5,
      imageUrl: 'https://images.pokemontcg.io/sv3pt5/199_hires.png',
      isFeatured: true,
      isBestSeller: false,
      isPreorder: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      game: p.game,
      tcgCategory: p.tcgCategory,
      expansion: p.expansion,
      cardRarity: p.cardRarity || '',
      cardNumber: p.cardNumber || '',
      language: p.language,
      condition: p.condition,
      tagline: p.tagline,
      description: p.description,
      priceUsd: p.priceUsd,
      compareAtPriceUsd: p.compareAtPriceUsd || 0,
      stock: p.stock,
      imageUrl: p.images[0]?.url || '',
      isFeatured: !!p.isFeatured,
      isBestSeller: !!p.isBestSeller,
      isPreorder: !!p.isPreorder,
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const productPayload = {
      name: formData.name,
      slug: slugify(formData.name),
      game: formData.game,
      tcgCategory: formData.tcgCategory,
      expansion: formData.expansion,
      cardRarity: formData.cardRarity || undefined,
      cardNumber: formData.cardNumber || undefined,
      language: formData.language,
      condition: formData.condition,
      tagline: formData.tagline,
      description: formData.description,
      status: 'published' as const,
      priceUsd: Number(formData.priceUsd),
      compareAtPriceUsd: formData.compareAtPriceUsd ? Number(formData.compareAtPriceUsd) : undefined,
      stock: Number(formData.stock),
      isFeatured: formData.isFeatured,
      isBestSeller: formData.isBestSeller,
      isPreorder: formData.isPreorder,
      rating: editingProduct?.rating ?? 5.0,
      reviewCount: editingProduct?.reviewCount ?? 15,
      features: editingProduct?.features,
      specs: editingProduct?.specs,
      images: [
        {
          id: editingProduct?.images[0]?.id || `img-${Date.now()}`,
          url: formData.imageUrl || 'https://images.pokemontcg.io/sv3pt5/199_hires.png',
          altText: formData.name,
          sortOrder: 1,
        },
      ],
      variants: [
        {
          id: editingProduct?.variants[0]?.id || `var-${Date.now()}`,
          productId: editingProduct?.id || 'new',
          sku: editingProduct?.variants[0]?.sku || `GL-${slugify(formData.name).slice(0, 10).toUpperCase()}`,
          title: editingProduct?.variants[0]?.title || 'Estándar',
          language: formData.language,
          condition: formData.condition,
          priceUsd: Number(formData.priceUsd),
          compareAtPriceUsd: formData.compareAtPriceUsd ? Number(formData.compareAtPriceUsd) : undefined,
          stock: Number(formData.stock),
          isDefault: true,
        },
      ],
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, productPayload);
    } else {
      addProduct(productPayload);
    }
    setIsModalOpen(false);
  };

  const filtered = products.filter((p) => {
    if (filterGame !== 'all' && p.game !== filterGame) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.expansion.toLowerCase().includes(q);
    }
    return true;
  });

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.58rem 0.8rem',
    border: '1px solid #CBD5E1',
    borderRadius: '8px',
    fontSize: '0.88rem',
    backgroundColor: '#FFFFFF',
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 900 }}>Productos & Cartas</h1>
          <p style={{ color: '#64748B', fontSize: '0.88rem', marginTop: '0.2rem' }}>
            Administrá tu catálogo en USD, stock y rarezas.
          </p>
        </div>

        <button onClick={openCreateModal} className="btn btn-primary">
          <Plus size={17} />
          <span>Nuevo Producto</span>
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', padding: '0.9rem 1rem', backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
        <div style={{ position: 'relative', width: '280px' }}>
          <input
            type="text"
            placeholder="Buscar carta o expansión..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '0.5rem 0.8rem 0.5rem 2.1rem', border: '1px solid #CBD5E1', borderRadius: '8px', fontSize: '0.84rem' }}
          />
          <Search size={15} color="#64748B" style={{ position: 'absolute', left: '0.7rem', top: '0.68rem' }} />
        </div>

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          {[
            { id: 'all', label: `Todos (${products.length})` },
            { id: 'pokemon', label: 'Pokémon' },
            { id: 'onepiece', label: 'One Piece' },
            { id: 'accessories', label: 'Accesorios' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterGame(tab.id)}
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: 700,
                backgroundColor: filterGame === tab.id ? '#0F172A' : '#F1F5F9',
                color: filterGame === tab.id ? '#FFFFFF' : '#334155',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflowX: 'auto' }}>
        <table style={{ width: '100%', minWidth: '720px', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
              <th style={{ padding: '0.75rem 1rem' }}>Producto</th>
              <th style={{ padding: '0.75rem 1rem' }}>Expansión</th>
              <th style={{ padding: '0.75rem 1rem' }}>Condición / Idioma</th>
              <th style={{ padding: '0.75rem 1rem' }}>Precio USD / ARS</th>
              <th style={{ padding: '0.75rem 1rem' }}>Stock</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((prod) => (
              <tr key={prod.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                    <img src={prod.images[0]?.url} alt={prod.name} style={{ width: '40px', height: '40px', objectFit: 'contain', backgroundColor: '#F8FAFC', borderRadius: '6px' }} />
                    <div>
                      <div style={{ fontWeight: 700, color: '#0F172A' }}>{prod.name}</div>
                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{prod.cardRarity || prod.tcgCategory}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>{prod.expansion}</td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <div style={{ fontWeight: 600 }}>{prod.condition}</div>
                  <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{prod.language}</div>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <div style={{ fontWeight: 800 }}>{formatCurrencyUsd(prod.priceUsd)}</div>
                  <div style={{ fontSize: '0.74rem', color: '#0284C7', fontWeight: 700 }}>{formatCurrencyArs(usdToArs(prod.priceUsd))}</div>
                </td>
                <td style={{ padding: '0.75rem 1rem' }}>
                  <span style={{ padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.74rem', fontWeight: 700, backgroundColor: prod.stock <= 2 ? '#FEE2E2' : '#DCFCE7', color: prod.stock <= 2 ? '#DC2626' : '#15803D' }}>
                    {prod.stock} u.
                  </span>
                </td>
                <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                  <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                    <button onClick={() => openEditModal(prod)} style={{ padding: '0.38rem', border: '1px solid #E2E8F0', borderRadius: '6px', color: '#0F172A' }} title="Editar">
                      <Edit size={15} />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`¿Eliminar "${prod.name}"?`)) deleteProduct(prod.id);
                      }}
                      style={{ padding: '0.38rem', border: '1px solid #FECACA', borderRadius: '6px', color: '#DC2626' }}
                      title="Eliminar"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.25rem' }}>{editingProduct ? 'Editar Producto' : 'Nuevo Producto / Carta'}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ color: '#64748B' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Nombre *</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} style={inputStyle} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Juego</label>
                  <select value={formData.game} onChange={(e) => setFormData((p) => ({ ...p, game: e.target.value as any }))} style={inputStyle}>
                    <option value="pokemon">Pokémon TCG</option>
                    <option value="onepiece">One Piece Card Game</option>
                    <option value="accessories">Accesorios</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Categoría</label>
                  <select value={formData.tcgCategory} onChange={(e) => setFormData((p) => ({ ...p, tcgCategory: e.target.value as any }))} style={inputStyle}>
                    <option value="booster_box">Booster Box</option>
                    <option value="etb">Elite Trainer Box (ETB)</option>
                    <option value="singles">Single / Carta Suelta</option>
                    <option value="preorder">Preventa</option>
                    <option value="accessories">Accesorios</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Expansión / Set</label>
                  <input type="text" required value={formData.expansion} onChange={(e) => setFormData((p) => ({ ...p, expansion: e.target.value }))} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Idioma</label>
                  <select value={formData.language} onChange={(e) => setFormData((p) => ({ ...p, language: e.target.value as any }))} style={inputStyle}>
                    <option value="Japonés">Japonés</option>
                    <option value="Inglés">Inglés</option>
                    <option value="Español">Español</option>
                    <option value="Multi">Multi</option>
                  </select>
                </div>
              </div>

              <div className="gl-grid-3" style={{ padding: '0.9rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Precio USD *</label>
                  <input type="number" step="0.5" min="1" required value={formData.priceUsd} onChange={(e) => setFormData((p) => ({ ...p, priceUsd: Number(e.target.value) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Precio Anterior Tachado (para % OFF)</label>
                  <input type="number" step="0.5" min="0" value={formData.compareAtPriceUsd} onChange={(e) => setFormData((p) => ({ ...p, compareAtPriceUsd: Number(e.target.value) }))} placeholder="0 = sin descuento" style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#0284C7' }}>Conversión ARS (Blue)</label>
                  <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#0284C7', paddingTop: '0.35rem' }}>
                    {formatCurrencyArs(usdToArs(formData.priceUsd))}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748B' }}>A {formatCurrencyArs(exchangeSettings.blueRate)}/USD</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.9rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Stock</label>
                  <input type="number" min="0" required value={formData.stock} onChange={(e) => setFormData((p) => ({ ...p, stock: Number(e.target.value) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>Condición</label>
                  <select value={formData.condition} onChange={(e) => setFormData((p) => ({ ...p, condition: e.target.value as any }))} style={inputStyle}>
                    <option value="Sellado Nuevo">Sellado Nuevo</option>
                    <option value="Near Mint (NM)">Near Mint (NM)</option>
                    <option value="Mint">Mint</option>
                    <option value="Lightly Played (LP)">Lightly Played (LP)</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>URL Imagen</label>
                <input type="url" value={formData.imageUrl} onChange={(e) => setFormData((p) => ({ ...p, imageUrl: e.target.value }))} style={inputStyle} />
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.84rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input type="checkbox" checked={formData.isFeatured} onChange={(e) => setFormData((p) => ({ ...p, isFeatured: e.target.checked }))} />
                  <span>Destacado</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input type="checkbox" checked={formData.isBestSeller} onChange={(e) => setFormData((p) => ({ ...p, isBestSeller: e.target.checked }))} />
                  <span>Etiqueta "Más Vendido"</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input type="checkbox" checked={formData.isPreorder} onChange={(e) => setFormData((p) => ({ ...p, isPreorder: e.target.checked }))} />
                  <span>Preventa</span>
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.7rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">Cancelar</button>
                <button type="submit" className="btn btn-primary">{editingProduct ? 'Guardar' : 'Crear'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
