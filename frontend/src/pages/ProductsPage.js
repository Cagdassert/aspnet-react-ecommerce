// frontend/src/pages/ProductsPage.js
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/client";
import { addToGuestCart } from "../utils/guestCartManager";
import CustomerTopNav from "../components/CustomerTopNav";
import Footer from "../components/Footer";
import "./ProductsPage.css";

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cartQuantities, setCartQuantities] = useState({});

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;

  useEffect(() => {
    // URL parametrelerinden search ve category al
    const searchParam = searchParams.get("search");
    const categoryParam = searchParams.get("category");
    
    const categoryId = categoryParam ? parseInt(categoryParam) : null;
    
    if (searchParam) {
      setSearch(searchParam);
    }
    setSelectedCategoryId(categoryId);

    const fetchInitial = async () => {
      try {
        setLoading(true);
        setError("");

        const [catRes] = await Promise.all([api.get("/Categories")]);
        setCategories(catRes.data || []);

        await fetchProducts(null, categoryId);
      } catch (err) {
        console.error(err);
        setError("Veriler yüklenirken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    };

    fetchInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const fetchProducts = async (overrideSearch, overrideCategoryId) => {
    try {
      setLoading(true);
      setError("");

      const categoryIdToUse = overrideCategoryId !== undefined ? overrideCategoryId : selectedCategoryId;

      const res = await api.get("/Products", {
        params: {
          categoryId: categoryIdToUse || undefined,
          search: (overrideSearch ?? search) || undefined,
          sort: sort || undefined,
        },
      });

      setProducts(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Ürünler yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (id) => {
    if (id == null) {
      navigate('/products');
    } else {
      navigate(`/products?category=${id}`);
    }
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    await fetchProducts();
  };

  const handleSortChange = async (e) => {
    setSort(e.target.value);
    await fetchProducts();
  };

  const handleAddToCart = async (product) => {
    try {
      setAddingId(product.id);
      setError("");
      setInfo("");

      if (isLoggedIn) {
        await api.post("/Cart/items", {
          productId: product.id,
          quantity: 1,
        });
      } else {
        addToGuestCart({
          productId: product.id,
          productName: product.name,
          unitPrice: product.price,
          quantity: 1,
        });
      }

      setCartQuantities(prev => ({
        ...prev,
        [product.id]: (prev[product.id] || 0) + 1
      }));

    } catch (err) {
      console.error(err);
      const backendMessage =
        err.response?.data?.message || err.response?.data || "";
      setError(backendMessage || "Sepete eklenirken bir hata oluştu.");
    } finally {
      setAddingId(null);
    }
  };

  const handleIncreaseQuantity = async (product) => {
    const currentQty = cartQuantities[product.id] || 0;
    if (currentQty >= product.stock) {
      setError("Stok miktarını aşamazsınız!");
      setTimeout(() => setError(""), 3000);
      return;
    }
    await handleAddToCart(product);
  };

  const handleDecreaseQuantity = async (product) => {
    const currentQty = cartQuantities[product.id] || 0;
    if (currentQty <= 0) return;

    try {
      setAddingId(product.id);
      setError("");

      if (isLoggedIn) {
        await api.post("/Cart/items", {
          productId: product.id,
          quantity: -1,
        });
      } else {
        addToGuestCart({
          productId: product.id,
          productName: product.name,
          unitPrice: product.price,
          quantity: -1,
        });
      }

      setCartQuantities(prev => ({
        ...prev,
        [product.id]: Math.max(0, (prev[product.id] || 0) - 1)
      }));

    } catch (err) {
      console.error(err);
      setError("Sepet güncellenirken bir hata oluştu.");
    } finally {
      setAddingId(null);
    }
  };

  const handleGoCart = () => {
    navigate("/cart");
  };

  const handleGoOrders = () => {
    if (isLoggedIn) navigate("/orders");
    else navigate("/login");
  };

  const handleGoProfile = () => {
    if (isLoggedIn) navigate("/profile");
    else navigate("/login");
  };

  const handleAuthButton = () => {
    if (isLoggedIn) {
      localStorage.removeItem("token");
      navigate("/login");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="products-container">
      <CustomerTopNav />
      
      {/* Filters Section */}
      <div className="filters-section">
        {/* Categories */}
        <div className="categories-wrapper">
          <div className="section-label">Kategoriler</div>
          <div className="categories-list">
            <button
              className={selectedCategoryId === null ? "category-chip active" : "category-chip"}
              onClick={() => handleCategoryClick(null)}
            >
              Tümü
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                className={selectedCategoryId === c.id ? "category-chip active" : "category-chip"}
                onClick={() => handleCategoryClick(c.id)}
                title={`ID: ${c.id}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Sort */}
        <div className="search-sort-wrapper">
          <div className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="🔍 Ürün ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit(e)}
            />
            <button className="search-btn" onClick={handleSearchSubmit}>
              Ara
            </button>
          </div>

          <select className="sort-select" value={sort} onChange={handleSortChange}>
            <option value="name">İsme göre (A-Z)</option>
            <option value="nameDesc">İsme göre (Z-A)</option>
            <option value="priceDesc">Fiyat (Düşük → Yüksek)</option>
            <option value="priceAsc">Fiyat (Yüksek → Düşük)</option>
          </select>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="message-box error-box">
          <span className="message-icon">⚠️</span>
          {error}
        </div>
      )}
      {info && (
        <div className="message-box success-box">
          <span className="message-icon">✓</span>
          {info}
        </div>
      )}

      {/* Products Grid */}
      <div className="products-content">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Ürünler yükleniyor...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>Ürün Bulunamadı</h3>
            <p>Aradığınız kriterlere uygun ürün yok</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((p) => {
              const isOutOfStock = p.stock <= 0;
              const isLowStock = p.stock > 0 && p.stock < 5;
              const inCart = (cartQuantities[p.id] || 0) > 0;

              return (
                <div 
                  key={p.id} 
                  className={`product-card ${isOutOfStock ? "disabled" : ""}`}
                  onClick={() => navigate(`/products/${p.id}`)}
                  style={{ cursor: "pointer" }}
                >
                  {/* Product Image */}
                  {p.imageUrl && (
                    <div className="product-image-container">
                      <img src={p.imageUrl} alt={p.name} className="product-image" />
                      {isOutOfStock && <div className="out-of-stock-overlay">Tükendi</div>}
                    </div>
                  )}

                  {/* Product Info */}
                  <div className="product-info">
                    <h3 className="product-name">{p.name}</h3>
                    {p.categoryName && (
                      <div className="product-category-badge" title={`CategoryId: ${p.categoryId}`}>
                        {p.categoryName}
                      </div>
                    )}
                    
                    <div className="product-price-row">
                      <span className="product-price">{p.price.toFixed(2)}₺</span>
                      <span className="unit-badge">1 KG</span>
                    </div>

                    {/* Add to Cart Button or Quantity Controls */}
                    {!inCart ? (
                      <button
                        className={`add-cart-button ${isOutOfStock ? "disabled" : ""}`}
                        onClick={(e) => { e.stopPropagation(); handleAddToCart(p); }}
                        disabled={addingId === p.id || isOutOfStock}
                      >
                        {isOutOfStock
                          ? "Stokta Yok"
                          : addingId === p.id
                          ? "Ekleniyor..."
                          : "🛒 Sepete Ekle"}
                      </button>
                    ) : (
                      <div className="quantity-controls" onClick={(e) => e.stopPropagation()}>
                        <button 
                          className="quantity-btn minus"
                          onClick={() => handleDecreaseQuantity(p)}
                          disabled={addingId === p.id}
                        >
                          −
                        </button>
                        <span className="quantity-display">{cartQuantities[p.id]}</span>
                        <button 
                          className="quantity-btn plus"
                          onClick={() => handleIncreaseQuantity(p)}
                          disabled={addingId === p.id || cartQuantities[p.id] >= p.stock}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default ProductsPage;