import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../../components/storefront/ProductCard';
import { Layers } from 'lucide-react';

export const CatalogPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories } = useStore();

  const searchQuery = searchParams.get('q') || '';
  const [selectedCategory, setSelectedCategory] = useState<string>(slug || 'all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');

  useEffect(() => {
    if (slug) {
      const matchedCat = categories.find((c) => c.slug === slug);
      setSelectedCategory(matchedCat ? matchedCat.slug : 'all');
    } else {
      setSelectedCategory('all');
    }
  }, [slug, categories]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((prod) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesName = prod.name.toLowerCase().includes(q);
          const matchesExp = prod.expansion.toLowerCase().includes(q);
          const matchesCardNo = prod.cardNumber?.toLowerCase().includes(q);
          const matchesDesc = prod.description.toLowerCase().includes(q);
          if (!matchesName && !matchesExp && !matchesCardNo && !matchesDesc) return false;
        }

        if (selectedCategory !== 'all') {
          if (selectedCategory === 'pokemon' && prod.game !== 'pokemon') return false;
          if ((selectedCategory === 'one-piece' || selectedCategory === 'one-piece-tcg') && prod.game !== 'onepiece') return false;
          if ((selectedCategory === 'sellados' || selectedCategory === 'pokemon-sellado') && (prod.tcgCategory !== 'booster_box' && prod.tcgCategory !== 'etb' && prod.tcgCategory !== 'packs' && prod.tcgCategory !== 'special_collection' && prod.tcgCategory !== 'preorder')) return false;
          if ((selectedCategory === 'graduadas' || selectedCategory === 'cartas-sueltas') && prod.tcgCategory !== 'singles') return false;
          if (selectedCategory === 'preventas' && !prod.isPreorder) return false;
          if (selectedCategory === 'accesorios' && prod.tcgCategory !== 'accessories') return false;
        }

        if (selectedLanguage !== 'all' && prod.language !== selectedLanguage) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.priceUsd - b.priceUsd;
        if (sortBy === 'price-high') return b.priceUsd - a.priceUsd;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return 0;
      });
  }, [products, searchQuery, selectedCategory, selectedLanguage, sortBy]);

  const activeCategoryTitle = useMemo(() => {
    if (slug) {
      const c = categories.find((cat) => cat.slug === slug);
      if (c) return c.name;
    }
    if (searchQuery) return `Resultados para "${searchQuery}"`;
    return 'Catálogo Completo TCG';
  }, [slug, categories, searchQuery]);

  const filterTabs = [
    { id: 'all', label: 'Todos' },
    { id: 'pokemon', label: 'Pokémon' },
    { id: 'one-piece', label: 'One Piece' },
    { id: 'sellados', label: 'Sellados' },
    { id: 'graduadas', label: 'Graduadas' },
    { id: 'accesorios', label: 'Accesorios' },
  ];

  return (
    <div style={{ padding: '2rem 0 4rem', backgroundColor: '#F8FAFC', minHeight: '70vh' }}>
      <div className="container">
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', display: 'flex', gap: '0.45rem', marginBottom: '0.4rem' }}>
            <Link to="/" style={{ color: '#475569' }}>Inicio</Link>
            <span>/</span>
            <span style={{ color: '#0F172A', fontWeight: 600 }}>{activeCategoryTitle}</span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0F172A' }}>{activeCategoryTitle}</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginTop: '0.2rem' }}>
            <p style={{ color: '#64748B', fontSize: '0.88rem', margin: 0 }}>
              {filteredProducts.length} {filteredProducts.length === 1 ? 'producto disponible' : 'productos disponibles'}
            </p>
            <Link
              to="/guia-estados"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.38rem 0.78rem',
                borderRadius: '8px',
                backgroundColor: '#FFF7ED',
                border: '1px solid #FED7AA',
                color: '#C2410C',
                fontSize: '0.8rem',
                fontWeight: 700,
              }}
            >
              <span>Guía de Estados (NM / LP / MP)</span>
            </Link>
          </div>
        </div>

        {/* Filter & Sort Toolbar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            padding: '0.9rem 1rem',
            backgroundColor: '#FFFFFF',
            borderRadius: '10px',
            border: '1px solid #E2E8F0',
            marginBottom: '1.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem' }}>
            {filterTabs.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCategory(tab.id)}
                  style={{
                    padding: '0.42rem 0.85rem',
                    borderRadius: '6px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    backgroundColor: active ? '#0F172A' : '#F1F5F9',
                    color: active ? '#FFFFFF' : '#334155',
                    transition: 'all 0.15s',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginLeft: 'auto' }}>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '6px',
                padding: '0.42rem 0.7rem',
                fontSize: '0.82rem',
                color: '#0F172A',
              }}
            >
              <option value="all">Idioma: Todos</option>
              <option value="Inglés">Inglés</option>
              <option value="Japonés">Japonés</option>
              <option value="Chino simplificado">Chino simplificado</option>
              <option value="Español">Español</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '6px',
                padding: '0.42rem 0.7rem',
                fontSize: '0.82rem',
                color: '#0F172A',
              }}
            >
              <option value="featured">Ordenar: Destacados</option>
              <option value="price-low">Menor Precio (USD)</option>
              <option value="price-high">Mayor Precio (USD)</option>
              <option value="name">Nombre A-Z</option>
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div
            style={{
              padding: '4rem 1rem',
              textAlign: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.9rem',
            }}
          >
            <Layers size={44} color="#CBD5E1" />
            <h3 style={{ fontSize: '1.15rem' }}>No encontramos productos con esos filtros</h3>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedLanguage('all');
                setSearchParams({});
              }}
              className="btn btn-primary"
            >
              Ver Todo el Catálogo
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.25rem' }}>
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
