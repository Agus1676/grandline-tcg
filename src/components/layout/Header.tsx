import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useExchangeRate } from '../../context/ExchangeRateContext';
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Instagram,
  Settings,
  ChevronRight,
} from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';

export const Header: React.FC = () => {
  const { totalItemsCount, openCartDrawer } = useCart();
  const { products, settings } = useStore();
  const { usdToArs } = useExchangeRate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const liveSearchResults =
    searchQuery.trim().length >= 2
      ? products
          .filter(
            (p) =>
              p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              p.expansion.toLowerCase().includes(searchQuery.toLowerCase()) ||
              (p.cardNumber && p.cardNumber.toLowerCase().includes(searchQuery.toLowerCase()))
          )
          .slice(0, 5)
      : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchOpen(false);
      navigate(`/catalogo?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogoClick = () => {
    setSearchOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems = [
    { label: 'POKÉMON', to: '/categoria/pokemon-sellado' },
    { label: 'SINGLES', to: '/categoria/cartas-sueltas' },
    { label: 'ONE PIECE', to: '/categoria/one-piece-tcg' },
    { label: 'ACCESORIOS', to: '/categoria/accesorios' },
    { label: '🔥 OFERTAS', to: '/catalogo', highlight: 'orange' },
    { label: '🚀 PREVENTA', to: '/categoria/preventas', highlight: 'amber' },
  ];

  return (
    <header className="st-header">
      <div className="container st-header-row">
        {/* Mobile menu button */}
        <button
          type="button"
          className="st-mobile-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Menú"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        {/* Circular Sunset-style Logo (always scrolls to top) */}
        <Link to="/" className="st-brand" onClick={handleLogoClick}>
          <div className="st-logo-circle">
            <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <circle cx="18" cy="18" r="16" fill="#0A0A0A" stroke="#F59E0B" strokeWidth="2.5" />
              <path d="M2 18C2 9.163 9.163 2 18 2C26.837 2 34 9.163 34 18H2Z" fill="#EA580C" />
              <line x1="2" y1="18" x2="34" y2="18" stroke="#F59E0B" strokeWidth="2.2" />
              <circle cx="18" cy="18" r="4.5" fill="#FFFFFF" stroke="#0A0A0A" strokeWidth="2" />
            </svg>
          </div>
          <span className="st-brand-name">GRAND LINE</span>
        </Link>

        {/* Centered Single-Line Nav */}
        <nav className="st-nav" aria-label="Navegación principal">
          {navItems.map((item) => (
            <Link
              key={item.to + item.label}
              to={item.to}
              className={`st-nav-link ${item.highlight ? `st-nav-${item.highlight}` : ''} ${
                location.pathname === item.to ? 'active' : ''
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Icon Actions */}
        <div className="st-actions" ref={searchRef}>
          <a
            href={settings.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="st-icon-btn"
            aria-label="Instagram"
            title={settings.instagramHandle}
          >
            <Instagram size={18} />
          </a>

          <button
            type="button"
            className="st-icon-btn"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Buscar"
            title="Buscar cartas o cajas"
          >
            <Search size={18} />
          </button>

          <Link to="/admin" className="st-icon-btn" aria-label="Admin" title="Panel Administrador">
            <Settings size={18} />
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            className="st-icon-btn st-cart-btn"
            aria-label="Carrito"
          >
            <ShoppingBag size={19} />
            {totalItemsCount > 0 && <span className="st-cart-badge">{totalItemsCount}</span>}
          </button>

          {/* Search Popover */}
          {searchOpen && (
            <div className="st-search-popover">
              <form onSubmit={handleSearchSubmit} className="st-search-form">
                <input
                  type="text"
                  autoFocus
                  placeholder="Buscar Pokémon 151, Charizard, One Piece..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" aria-label="Ir">
                  <Search size={16} />
                </button>
              </form>

              {searchQuery.trim().length >= 2 && (
                <div className="st-search-results">
                  {liveSearchResults.length > 0 ? (
                    liveSearchResults.map((p) => (
                      <Link
                        key={p.id}
                        to={`/producto/${p.slug}`}
                        className="st-search-item"
                        onClick={() => setSearchOpen(false)}
                      >
                        <img src={p.images[0]?.url} alt={p.name} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="st-search-name">{p.name}</div>
                          <div className="st-search-price">
                            USD {formatCurrencyUsd(p.priceUsd)} · ({formatCurrencyArs(usdToArs(p.priceUsd))})
                          </div>
                        </div>
                        <ChevronRight size={14} color="#64748B" />
                      </Link>
                    ))
                  ) : (
                    <div className="st-search-empty">Sin resultados para "{searchQuery}"</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="st-mobile-menu">
          <form onSubmit={handleSearchSubmit} className="st-mobile-search">
            <input
              type="text"
              placeholder="Buscar cartas o expansiones..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" aria-label="Buscar">
              <Search size={17} />
            </button>
          </form>
          {navItems.map((item) => (
            <Link
              key={item.to + item.label}
              to={item.to}
              className="st-mobile-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/admin"
            className="st-mobile-link st-mobile-admin"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Settings size={16} />
            <span>PANEL ADMIN & ESTADÍSTICAS</span>
          </Link>
        </div>
      )}

      <style>{`
        .st-header {
          position: sticky;
          top: 0;
          z-index: 50;
          background: #0A0A0A;
          border-bottom: 1px solid #1F1F1F;
          color: #FFFFFF;
        }
        .st-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 64px;
          gap: 1rem;
        }
        .st-mobile-btn {
          display: none;
          color: #FFFFFF;
          padding: 0.3rem;
        }
        .st-brand {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          flex-shrink: 0;
        }
        .st-logo-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #F59E0B, #EA580C);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2px;
        }
        .st-brand-name {
          font-family: var(--font-display);
          font-size: 0.95rem;
          font-weight: 900;
          letter-spacing: 0.05em;
          color: #FFFFFF;
          white-space: nowrap;
        }
        .st-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1.45rem;
          flex: 1;
        }
        .st-nav-link {
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: #D4D4D8;
          white-space: nowrap;
          transition: color 0.15s;
        }
        .st-nav-link:hover,
        .st-nav-link.active {
          color: #FFFFFF;
        }
        .st-nav-orange { color: #FB923C; }
        .st-nav-amber { color: #FBBF24; }
        .st-actions {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.85rem;
          flex-shrink: 0;
        }
        .st-icon-btn {
          position: relative;
          color: #E4E4E7;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.35rem;
          transition: color 0.15s;
        }
        .st-icon-btn:hover {
          color: #FB923C;
        }
        .st-cart-badge {
          position: absolute;
          top: -3px;
          right: -5px;
          min-width: 17px;
          height: 17px;
          padding: 0 4px;
          border-radius: 9999px;
          background: #EA580C;
          color: #FFFFFF;
          font-size: 0.65rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .st-search-popover {
          position: absolute;
          top: calc(100% + 12px);
          right: 0;
          width: 340px;
          max-width: 90vw;
          background: #FFFFFF;
          color: #0F172A;
          border-radius: 10px;
          border: 1px solid #E2E8F0;
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.35);
          overflow: hidden;
          z-index: 70;
        }
        .st-search-form {
          display: flex;
          align-items: center;
          padding: 0.55rem 0.8rem;
          border-bottom: 1px solid #E2E8F0;
        }
        .st-search-form input {
          flex: 1;
          border: none;
          outline: none;
          font-size: 0.86rem;
          color: #0F172A;
        }
        .st-search-form button {
          color: #EA580C;
          display: flex;
        }
        .st-search-item {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.6rem 0.8rem;
          border-bottom: 1px solid #F1F5F9;
        }
        .st-search-item:hover {
          background: #F8FAFC;
        }
        .st-search-item img {
          width: 36px;
          height: 36px;
          object-fit: contain;
        }
        .st-search-name {
          font-size: 0.8rem;
          font-weight: 700;
          color: #0F172A;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .st-search-price {
          font-size: 0.74rem;
          font-weight: 700;
          color: #DC2626;
        }
        .st-search-empty {
          padding: 0.85rem;
          font-size: 0.82rem;
          color: #64748B;
          text-align: center;
        }
        .st-mobile-menu {
          display: none;
        }
        @media (max-width: 960px) {
          .st-nav { display: none; }
          .st-mobile-btn { display: flex; }
          .st-mobile-menu {
            display: flex;
            flex-direction: column;
            background: #111111;
            border-top: 1px solid #262626;
            padding: 1rem 1.25rem 1.35rem;
            gap: 0.45rem;
          }
          .st-mobile-search {
            display: flex;
            background: #1F1F1F;
            border-radius: 8px;
            padding: 0.45rem 0.75rem;
            margin-bottom: 0.5rem;
          }
          .st-mobile-search input {
            flex: 1;
            background: transparent;
            border: none;
            outline: none;
            color: #FFFFFF;
            font-size: 0.88rem;
          }
          .st-mobile-search button { color: #FB923C; }
          .st-mobile-link {
            padding: 0.55rem 0;
            font-size: 0.88rem;
            font-weight: 700;
            color: #E4E4E7;
            border-bottom: 1px solid #1F1F1F;
          }
          .st-mobile-admin {
            display: flex;
            align-items: center;
            gap: 0.45rem;
            color: #FB923C;
            border-bottom: none;
            padding-top: 0.7rem;
          }
        }
      `}</style>
    </header>
  );
};
