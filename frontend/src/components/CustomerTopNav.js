import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../api/client';
import './CustomerTopNav.css';

export default function CustomerTopNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesDropdown, setCategoriesDropdown] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Categories ve cart sayısını yükle
  useEffect(() => {
    const fetchData = async () => {
      try {
        const catRes = await api.get('/Categories');
        setCategories(catRes.data || []);
      } catch (err) {
        console.error('Categories load error:', err);
      }
    };
    fetchData();
  }, []);

  // Cart sayısını güncelle
  useEffect(() => {
    const updateCartCount = async () => {
      try {
        if (isLoggedIn) {
          // Giriş yapan kullanıcı
          const cartRes = await api.get('/Cart');
          const items = cartRes.data.items || cartRes.data || [];
          setCartCount(items.length);
        } else {
          // Misafir
          const guestCart = localStorage.getItem('guestCart');
          if (guestCart) {
            const parsed = JSON.parse(guestCart);
            setCartCount(Array.isArray(parsed) ? parsed.length : 0);
          } else {
            setCartCount(0);
          }
        }
      } catch (err) {
        console.error('Cart count error:', err);
      }
    };

    updateCartCount();
    // Her sayfada güncellensin
    const interval = setInterval(updateCartCount, 2000);
    return () => clearInterval(interval);
  }, [isLoggedIn, location]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const goToCategory = (categoryId) => {
    setCategoriesDropdown(false);
    setMobileMenuOpen(false);
    navigate(`/products?category=${categoryId}`);
  };

  const goToCart = () => {
    setMobileMenuOpen(false);
    navigate('/cart');
  };

  const goToHome = () => {
    setMobileMenuOpen(false);
    navigate('/products');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <nav className="customer-topnav">
      <div className="customer-topnav-container">
        {/* Logo */}
        <div className="topnav-left">
          <button className="topnav-logo" onClick={goToHome}>
            <img src="/safillayla-logo.svg" alt="Saf Yayla" className="logo-img" />
            <span className="logo-text">Saf Yayla</span>
          </button>
        </div>

        {/* Desktop Menu */}
        <div className="topnav-center">
          <div className="categories-dropdown">
            <button
              className={`categories-btn ${categoriesDropdown ? 'active' : ''}`}
              onClick={() => setCategoriesDropdown(!categoriesDropdown)}
            >
              Kategoriler ▼
            </button>
            {categoriesDropdown && (
              <div className="dropdown-menu">
                {categories.length > 0 ? (
                  categories.map((cat) => (
                    <button
                      key={cat.id}
                      className="dropdown-item"
                      onClick={() => goToCategory(cat.id)}
                      title={`Kategori ID: ${cat.id}`}
                    >
                      {cat.name}
                    </button>
                  ))
                ) : (
                  <div className="dropdown-item disabled">Kategoriler yükleniyor...</div>
                )}
              </div>
            )}
          </div>

          {/* Search Bar */}
          <form className="search-form" onSubmit={handleSearch}>
            <input
              type="text"
              className="search-input"
              placeholder="Ürün ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="search-btn">🔍</button>
          </form>
        </div>

        {/* Right Menu */}
        <div className="topnav-right">
          {/* Ürünler Butonu */}
          <button className="topnav-nav-btn" onClick={goToHome} title="Ürünleri Göster">
            Ürünler
          </button>

          {/* Cart Icon */}
          <button className="topnav-icon cart-icon" onClick={goToCart} title="Sepetim">
            🛒
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>

          {/* User Menu */}
          <div className="user-menu">
            {isLoggedIn ? (
              <div className="user-menu-wrapper">
                <button 
                  className="topnav-user-btn"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                >
                  👤 Hesabım
                </button>
                {userMenuOpen && (
                  <div className="user-dropdown">
                    <button onClick={() => { setUserMenuOpen(false); setMobileMenuOpen(false); navigate('/orders'); }}>
                      Siparişlerim
                    </button>
                    <button onClick={() => { setUserMenuOpen(false); setMobileMenuOpen(false); navigate('/profile'); }}>
                      Profil
                    </button>
                    <button onClick={handleLogout} className="logout-btn">
                      Çıkış Yap
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  className="topnav-login-btn"
                  onClick={() => { setMobileMenuOpen(false); navigate('/login'); }}
                >
                  Giriş Yap
                </button>
                <button
                  className="topnav-register-btn"
                  onClick={() => { setMobileMenuOpen(false); navigate('/register'); }}
                >
                  Kayıt Ol
                </button>
              </>
            )}
          </div>

          {/* Hamburger Menu (Mobile) */}
          <button
            className={`hamburger ${mobileMenuOpen ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu">
          <button onClick={() => { setMobileMenuOpen(false); navigate('/products'); }}>
            Ürünler
          </button>

          <div className="mobile-categories">
            <button
              className="mobile-categories-toggle"
              onClick={() => setCategoriesDropdown(!categoriesDropdown)}
            >
              Kategoriler {categoriesDropdown ? '▲' : '▼'}
            </button>
            {categoriesDropdown && (
              <div className="mobile-categories-list">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    className="mobile-category-item"
                    onClick={() => goToCategory(cat.id)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button onClick={goToCart}>
            Sepet {cartCount > 0 && `(${cartCount})`}
          </button>

          {isLoggedIn ? (
            <>
              <button onClick={() => { setMobileMenuOpen(false); navigate('/orders'); }}>
                Siparişlerim
              </button>
              <button onClick={() => { setMobileMenuOpen(false); navigate('/profile'); }}>
                Profil
              </button>
              <button onClick={handleLogout} className="logout-btn">
                Çıkış Yap
              </button>
            </>
          ) : (
            <>
              <button onClick={() => { setMobileMenuOpen(false); navigate('/login'); }}>
                Giriş Yap
              </button>
              <button onClick={() => { setMobileMenuOpen(false); navigate('/register'); }}>
                Kayıt Ol
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
