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
  Settings,
  ChevronRight,
} from 'lucide-react';
import { formatCurrencyArs, formatCurrencyUsd } from '../../lib/utils';

export const Header: React.FC = () => {
  const { totalItemsCount, openCartDrawer, subtotalUsd, subtotalArs } = useCart();
  const { products, settings } = useStore();
  const { usdToArs } = useExchangeRate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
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
      setIsSearchFocused(false);
      navigate(`/catalogo?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    { label: 'Inicio', to: '/' },
    { label: 'Pokémon Sellado', to: '/categoria/pokemon-sellado' },
    { label: 'Singles & Promos', to: '/categoria/cartas-sueltas' },
    { label: 'One Piece TCG', to: '/categoria/one-piece-tcg' },
    { label: 'Preventas', to: '/categoria/preventas' },
    { label: 'Accesorios', to: '/categoria/accesorios' },
    { label: 'Todo el Catálogo', to: '/catalogo' },
  ];

  return (
    <header className="gl-header">
      {/* Main Row */}
      <div className="gl-header-main">
        <div className="container gl-header-row">
          <button
            type="button"
            className="gl-mobile-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menú"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Brand Logo (never wraps, scrolls to top) */}
          <Link
            to="/"
            className="gl-brand"
            onClick={() => {
              setIsSearchFocused(false);
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <circle cx="18" cy="18" r="16" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
              <path d="M2 18C2 9.163 9.163 2 18 2C26.837 2 34 9.163 34 18H2Z" fill="#DC2626" stroke="#0F172A" strokeWidth="2.5" />
              <line x1="2" y1="18" x2="34" y2="18" stroke="#0F172A" strokeWidth="2.5" />
              <circle cx="18" cy="18" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
              <circle cx="18" cy="18" r="2" fill="#0F172A" />
            </svg>
            <div className="gl-brand-text">
              <span className="gl-brand-name">{settings.storeName.toUpperCase()}</span>
              <span className="gl-brand-sub">POKÉMON & ONE PIECE ARG</span>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="gl-search-wrap" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="gl-search-form">
              <input
                type="text"
                placeholder="Buscar cartas, booster boxes, expansiones (ej: 151, Charizard)..."
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchFocused(true);
                }}
                className="gl-search-input"
              />
              <button type="submit" className="gl-search-btn" aria-label="Buscar">
                <Search size={17} />
              </button>
            </form>

            {isSearchFocused && searchQuery.trim().length >= 2 && (
              <div className="gl-search-dropdown">
                {liveSearchResults.length > 0 ? (
                  <>
                    {liveSearchResults.map((prod) => (
                      <Link
                        key={prod.id}
                        to={`/producto/${prod.slug}`}
                        className="gl-search-item"
                        onClick={() => setIsSearchFocused(false)}
                      >
                        <img src={prod.images[0]?.url} alt={prod.name} />
                        <div className="gl-search-item-info">
                          <div className="gl-search-item-name">{prod.name}</div>
                          <div className="gl-search-item-meta">
                            {formatCurrencyUsd(prod.priceUsd)} · {formatCurrencyArs(usdToArs(prod.priceUsd))}
                          </div>
                        </div>
                        <ChevronRight size={15} color="#94A3B8" />
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="gl-search-all"
                    >
                      Ver todos los resultados para "{searchQuery}"
                    </button>
                  </>
                ) : (
                  <div className="gl-search-empty">
                    No encontramos cartas o cajas con "{searchQuery}".
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Actions */}
          <div className="gl-header-actions">
            <Link to="/admin" className="gl-admin-link" title="Panel de Administración">
              <Settings size={16} />
              <span>Admin</span>
            </Link>

            <button
              type="button"
              onClick={openCartDrawer}
              className="gl-cart-btn"
              aria-label="Abrir Carrito"
            >
              <div className="gl-cart-icon-wrap">
                <ShoppingBag size={19} />
                {totalItemsCount > 0 && (
                  <span className="gl-cart-badge">{totalItemsCount}</span>
                )}
              </div>
              <div className="gl-cart-text">
                <span className="gl-cart-label">USD {formatCurrencyUsd(subtotalUsd)}</span>
                <span className="gl-cart-total">{formatCurrencyArs(subtotalArs)} ARS</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Category Sub-Navbar */}
      <nav className="gl-subnav" aria-label="Categorías">
        <div className="container gl-subnav-inner">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`gl-subnav-link ${isActive ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="gl-mobile-menu">
          <form onSubmit={handleSearchSubmit} className="gl-mobile-search">
            <input
              type="text"
              placeholder="Buscar cartas o expansiones..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" aria-label="Buscar">
              <Search size={18} />
            </button>
          </form>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="gl-mobile-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/admin"
            className="gl-mobile-link gl-mobile-admin"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Settings size={16} />
            <span>Panel de Administración & Estadísticas</span>
          </Link>
        </div>
      )}

      <style>{`
        .gl-header {
          position: sticky;
          top: 0;
          z-index: 40;
          background: #FFFFFF;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
        }
        .gl-header-main {
          border-bottom: 1px solid #E2E8F0;
        }
        .gl-header-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          height: 74px;
        }
        .gl-mobile-btn {
          display: none;
          color: #0F172A;
          padding: 0.35rem;
        }
        .gl-brand {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-shrink: 0;
        }
        .gl-brand-text {
          display: flex;
          flex-direction: column;
        }
        .gl-brand-name {
          font-family: var(--font-display);
          font-size: 1.15rem;
          font-weight: 900;
          color: #0F172A;
          letter-spacing: -0.02em;
          line-height: 1.1;
          white-space: nowrap;
        }
        .gl-brand-sub {
          font-size: 0.64rem;
          font-weight: 700;
          color: #64748B;
          letter-spacing: 0.08em;
          white-space: nowrap;
        }
        .gl-search-wrap {
          position: relative;
          flex: 1;
          max-width: 500px;
        }
        .gl-search-form {
          display: flex;
          align-items: center;
          background: #F1F5F9;
          border: 1px solid #E2E8F0;
          border-radius: 8px;
          overflow: hidden;
          transition: border-color 0.15s, background 0.15s;
        }
        .gl-search-form:focus-within {
          background: #FFFFFF;
          border-color: #0F172A;
        }
        .gl-search-input {
          width: 100%;
          padding: 0.6rem 0.9rem;
          background: transparent;
          border: none;
          outline: none;
          font-size: 0.86rem;
          color: #0F172A;
        }
        .gl-search-input::placeholder {
          color: #64748B;
        }
        .gl-search-btn {
          padding: 0.6rem 0.9rem;
          color: #475569;
          display: flex;
          align-items: center;
        }
        .gl-search-btn:hover {
          color: #0F172A;
        }
        .gl-search-dropdown {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          box-shadow: 0 12px 30px rgba(15, 23, 42, 0.14);
          z-index: 60;
          overflow: hidden;
        }
        .gl-search-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.65rem 0.9rem;
          border-bottom: 1px solid #F1F5F9;
          transition: background 0.15s;
        }
        .gl-search-item:hover {
          background: #F8FAFC;
        }
        .gl-search-item img {
          width: 40px;
          height: 40px;
          object-fit: contain;
          background: #F8FAFC;
          border-radius: 6px;
        }
        .gl-search-item-info {
          flex: 1;
          min-width: 0;
        }
        .gl-search-item-name {
          font-size: 0.84rem;
          font-weight: 600;
          color: #0F172A;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .gl-search-item-meta {
          font-size: 0.76rem;
          color: #0284C7;
          font-weight: 600;
        }
        .gl-search-all {
          width: 100%;
          padding: 0.65rem;
          font-size: 0.82rem;
          font-weight: 700;
          color: #DC2626;
          background: #F8FAFC;
          text-align: center;
        }
        .gl-search-empty {
          padding: 1rem;
          font-size: 0.84rem;
          color: #64748B;
          text-align: center;
        }
        .gl-header-actions {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-shrink: 0;
        }
        .gl-admin-link {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 0.8rem;
          border-radius: 8px;
          border: 1px solid #E2E8F0;
          font-size: 0.82rem;
          font-weight: 600;
          color: #334155;
          transition: all 0.15s;
          white-space: nowrap;
        }
        .gl-admin-link:hover {
          border-color: #0F172A;
          color: #0F172A;
          background: #F8FAFC;
        }
        .gl-cart-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.45rem 0.9rem;
          border-radius: 8px;
          background: #0F172A;
          color: #FFFFFF;
          transition: background 0.15s;
        }
        .gl-cart-btn:hover {
          background: #1E293B;
        }
        .gl-cart-icon-wrap {
          position: relative;
          display: flex;
        }
        .gl-cart-badge {
          position: absolute;
          top: -6px;
          right: -8px;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          border-radius: 9999px;
          background: #DC2626;
          color: #FFFFFF;
          font-size: 0.68rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .gl-cart-text {
          display: flex;
          flex-direction: column;
          text-align: left;
          line-height: 1.15;
        }
        .gl-cart-label {
          font-size: 0.68rem;
          color: #CBD5E1;
        }
        .gl-cart-total {
          font-size: 0.82rem;
          font-weight: 700;
          color: #FFFFFF;
        }
        .gl-subnav {
          background: #F8FAFC;
          border-bottom: 1px solid #E2E8F0;
        }
        .gl-subnav-inner {
          display: flex;
          align-items: center;
          gap: 1.75rem;
          height: 44px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .gl-subnav-inner::-webkit-scrollbar {
          display: none;
        }
        .gl-subnav-link {
          font-size: 0.84rem;
          font-weight: 600;
          color: #475569;
          white-space: nowrap;
          padding: 0.25rem 0;
          border-bottom: 2px solid transparent;
          transition: color 0.15s, border-color 0.15s;
        }
        .gl-subnav-link:hover,
        .gl-subnav-link.active {
          color: #0F172A;
          border-bottom-color: #DC2626;
        }
        .gl-mobile-menu {
          display: none;
        }
        @media (max-width: 900px) {
          .gl-mobile-btn { display: flex; }
          .gl-search-wrap { display: none; }
          .gl-subnav { display: none; }
          .gl-admin-link span { display: none; }
          .gl-cart-text { display: none; }
          .gl-mobile-menu {
            display: flex;
            flex-direction: column;
            padding: 1rem 1.25rem 1.5rem;
            background: #FFFFFF;
            border-bottom: 1px solid #E2E8F0;
            gap: 0.5rem;
          }
          .gl-mobile-search {
            display: flex;
            background: #F1F5F9;
            border-radius: 8px;
            padding: 0.4rem 0.75rem;
            margin-bottom: 0.5rem;
          }
          .gl-mobile-search input {
            flex: 1;
            border: none;
            background: transparent;
            outline: none;
            font-size: 0.9rem;
          }
          .gl-mobile-link {
            padding: 0.6rem 0;
            font-size: 0.95rem;
            font-weight: 600;
            color: #0F172A;
            border-bottom: 1px solid #F1F5F9;
          }
          .gl-mobile-admin {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            color: #DC2626;
            border-bottom: none;
            padding-top: 0.75rem;
          }
        }
      `}</style>
    </header>
  );
};
