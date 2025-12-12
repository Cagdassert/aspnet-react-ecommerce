// frontend/src/pages/ProductDetailPage.js
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/client";
import { addToGuestCart } from "../utils/guestCartManager";
import CustomerTopNav from "../components/CustomerTopNav";
import Footer from "../components/Footer";
import "./ProductDetailPage.css";

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [adding, setAdding] = useState(false);

  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;

  useEffect(() => {
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get(`/Products/${id}`);
      setProduct(res.data);
    } catch (err) {
      console.error("Ürün yüklenemedi:", err);
      setError("Ürün bulunamadı.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) return;
    
    setAdding(true);
    setMessage({ type: "", text: "" });

    try {
      if (isLoggedIn) {
        await api.post("/Cart/items", {
          productId: product.id,
          quantity: quantity
        });
      } else {
        addToGuestCart(product, quantity);
      }
      setMessage({ type: "success", text: `${quantity} adet "${product.name}" sepete eklendi!` });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error("Sepete eklenemedi:", err);
      setMessage({ type: "error", text: "Sepete eklenirken bir hata oluştu." });
    } finally {
      setAdding(false);
    }
  };

  const incrementQuantity = () => {
    if (product && quantity < product.stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  if (loading) {
    return (
      <div className="product-detail-container">
        <CustomerTopNav />
        <div className="product-detail-content">
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Ürün yükleniyor...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-container">
        <CustomerTopNav />
        <div className="product-detail-content">
          <div className="error-state">
            <h2>😔 Ürün Bulunamadı</h2>
            <p>{error || "Bu ürün mevcut değil."}</p>
            <button className="back-btn" onClick={() => navigate("/products")}>
              ← Ürünlere Dön
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="product-detail-container">
      <CustomerTopNav />
      
      <div className="product-detail-content">
        <button className="back-btn" onClick={() => navigate("/products")}>
          ← Ürünlere Geri Dön
        </button>

        <div className="product-detail-wrapper">
          {/* Sol: Ürün Görseli */}
          <div className="product-detail-image">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} />
            ) : (
              <div className="no-image">Görsel Yok</div>
            )}
            {isOutOfStock && <div className="out-of-stock-overlay">Tükendi</div>}
          </div>

          {/* Sağ: Ürün Bilgileri */}
          <div className="product-detail-info">
            <div className="product-detail-header">
              <h1 className="product-detail-name">{product.name}</h1>
              {product.categoryName && (
                <span className="product-category">{product.categoryName}</span>
              )}
            </div>

            <div className="price-section">
              <span className="product-price">{product.price.toFixed(2)}₺</span>
              <span className="unit-badge">/ KG</span>
            </div>

            {/* Stok durumu: sadece VAR veya YOK */}
            <div className={`stock-status ${isOutOfStock ? "out-of-stock" : "in-stock"}`}>
              {isOutOfStock ? "❌ Stokta Yok" : "✓ Stokta Var"}
            </div>

            {message.text && (
              <div className={message.type === "success" ? "success-box" : "error-box"}>
                {message.text}
              </div>
            )}

            {!isOutOfStock && (
              <div className="cart-section">
                <div className="quantity-selector">
                  <label>Miktar:</label>
                  <div className="quantity-input-group">
                    <button onClick={decrementQuantity} disabled={quantity <= 1}>−</button>
                    <input 
                      type="number" 
                      value={quantity} 
                      readOnly 
                      min="1" 
                      max={product.stock}
                    />
                    <button onClick={incrementQuantity} disabled={quantity >= product.stock}>+</button>
                  </div>
                </div>

                <button 
                  className={`add-to-cart-btn ${adding ? "disabled" : ""}`}
                  onClick={handleAddToCart}
                  disabled={adding}
                >
                  {adding ? "Ekleniyor..." : "🛒 Sepete Ekle"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Ürün Açıklaması */}
        {product.description && (
          <div className="product-description-section">
            <h2>Ürün Açıklaması</h2>
            <p className="product-description">{product.description}</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default ProductDetailPage;
