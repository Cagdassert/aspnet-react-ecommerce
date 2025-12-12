// frontend/src/pages/CartPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import {
  getGuestCart,
  clearGuestCart,
  removeGuestItem,
  updateGuestItemQuantity,
} from "../utils/guestCartManager";
import CustomerTopNav from "../components/CustomerTopNav";
import Footer from "../components/Footer";
import "./CartPage.css";

function CartPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const isGuest = !token;

  const recalcTotal = (list) => {
    setTotal(list.reduce((sum, it) => sum + (it.lineTotal || 0), 0));
  };

  const loadGuestCart = async () => {
    const guestItems = getGuestCart();

    if (!guestItems.length) {
      setItems([]);
      setTotal(0);
      return;
    }

    try {
      const prodRes = await api.get("/Products");
      const products = prodRes.data || [];
      const map = new Map(products.map((p) => [p.id, p]));

      const viewItems = guestItems
        .map((g) => {
          const prod = map.get(g.productId);

          const unitPrice = Number(g.unitPrice ?? prod?.price ?? 0);
          const quantity = Number(g.quantity || 1);
          const stock = typeof prod?.stock === "number" ? prod.stock : null;

          if (!prod && unitPrice === 0) return null;

          return {
            productId: g.productId,
            productName: g.productName || prod?.name || "Ürün",
            unitPrice,
            quantity,
            stock,
            imageUrl: prod?.imageUrl || null,
            lineTotal: unitPrice * quantity,
          };
        })
        .filter(Boolean);

      setItems(viewItems);
      recalcTotal(viewItems);
    } catch (err) {
      console.error(err);
      const fallbackItems = guestItems.map((g) => {
        const unitPrice = Number(g.unitPrice ?? 0);
        const quantity = Number(g.quantity || 1);

        return {
          productId: g.productId,
          productName: g.productName || "Ürün",
          unitPrice,
          quantity,
          stock: null,
          imageUrl: null,
          lineTotal: unitPrice * quantity,
        };
      });

      setItems(fallbackItems);
      recalcTotal(fallbackItems);
    }
  };

  const loadUserCart = async () => {
    const [cartRes, prodRes] = await Promise.all([
      api.get("/Cart"),
      api.get("/Products"),
    ]);

    const data = cartRes.data;
    const products = prodRes.data || [];
    const map = new Map(products.map((p) => [p.id, p]));

    const cartItems = (data.items || data || []).map((i) => {
      const prod = map.get(i.productId);
      const unitPrice = Number(i.unitPrice ?? i.price ?? prod?.price ?? 0);
      const quantity = Number(i.quantity || 0);
      const stock = typeof prod?.stock === "number" ? prod.stock : null;

      return {
        productId: i.productId,
        productName: i.productName || prod?.name || "Ürün",
        unitPrice,
        quantity,
        stock,
        imageUrl: prod?.imageUrl || null,
        lineTotal: unitPrice * quantity,
      };
    });

    setItems(cartItems);
    recalcTotal(cartItems);
  };

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        setError("");

        if (isGuest) {
          await loadGuestCart();
        } else {
          await loadUserCart();
        }
      } catch (err) {
        console.error(err);
        if (!isGuest) {
          setError("Sepet yüklenirken bir hata oluştu.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGuest]);

  const handleRemoveItem = async (productId) => {
    try {
      setError("");

      if (isGuest) {
        removeGuestItem(productId);
        await loadGuestCart();
      } else {
        await api.delete(`/Cart/items/${productId}`);
        await loadUserCart();
      }
    } catch (err) {
      console.error(err);
      setError("Ürün sepetten kaldırılırken hata oluştu.");
    }
  };

  const handleUpdateQuantity = async (item, newQuantity) => {
    if (newQuantity <= 0) {
      await handleRemoveItem(item.productId);
      return;
    }

    if (item.stock != null && newQuantity > item.stock) {
      setError(`Bu ürün için en fazla ${item.stock} adet ekleyebilirsiniz.`);
      setTimeout(() => setError(""), 3000);
      return;
    }

    try {
      setError("");

      if (isGuest) {
        updateGuestItemQuantity(item.productId, newQuantity);
        await loadGuestCart();
      } else {
        await api.put(`/Cart/items/${item.productId}`, {
          quantity: newQuantity,
        });
        await loadUserCart();
      }
    } catch (err) {
      console.error(err);
      setError("Miktar güncellenirken bir hata oluştu.");
    }
  };

  const handleIncrease = (item) => handleUpdateQuantity(item, item.quantity + 1);
  const handleDecrease = (item) => handleUpdateQuantity(item, item.quantity - 1);

  const handleClearCart = async () => {
    try {
      setError("");

      if (isGuest) {
        clearGuestCart();
      } else {
        await api.delete("/Cart");
      }

      setItems([]);
      setTotal(0);
    } catch (err) {
      console.error(err);
      setError("Sepet temizlenirken hata oluştu.");
    }
  };

  const handleCheckout = () => {
    navigate("/checkout");
  };

  const handleContinue = () => {
    navigate("/products");
  };

  return (
    <div className="cart-page">
      <CustomerTopNav />
      
      <div className="cart-container">
        {/* Error Message */}
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="cart-loading">
            <div className="spinner"></div>
            <p>Sepetiniz yükleniyor...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="cart-empty">
            <div className="empty-icon">🛒</div>
            <h3>Sepetiniz Boş</h3>
            <p>Henüz sepetinize ürün eklemediniz</p>
            <button className="btn-start-shopping" onClick={handleContinue}>
              Alışverişe Başla
            </button>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Left: Cart Items */}
            <div className="cart-items-section">
              {items.map((item) => {
                const atMax = item.stock != null && item.quantity >= item.stock;

                return (
                  <div key={item.productId} className="cart-item">
                    {/* Product Image */}
                    {item.imageUrl && (
                      <div className="item-image-wrapper">
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="item-image"
                        />
                      </div>
                    )}

                    {/* Product Info */}
                    <div className="item-details">
                      <h4 className="item-name">{item.productName}</h4>
                      <div className="item-price-info">
                        <span className="item-unit-price">
                          {item.unitPrice.toFixed(2)}₺ / KG
                        </span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="item-quantity-section">
                        <div className="quantity-controls">
                          <button
                            className="qty-btn minus"
                            onClick={() => handleDecrease(item)}
                            disabled={item.quantity <= 1}
                          >
                            −
                          </button>
                          <span className="qty-value">{item.quantity}</span>
                          <button
                            className="qty-btn plus"
                            onClick={() => handleIncrease(item)}
                            disabled={atMax}
                          >
                            +
                          </button>
                        </div>
                        {atMax && (
                          <span className="stock-warning">
                            ⚠️ Maksimum stok adedine ulaştınız
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right Side: Total & Remove */}
                    <div className="item-right">
                      <div className="item-total-price">
                        {item.lineTotal.toFixed(2)}₺
                      </div>
                      <button
                        className="btn-remove"
                        onClick={() => handleRemoveItem(item.productId)}
                      >
                        Kaldır
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: Order Summary */}
            <div className="cart-summary">
              <h3 className="summary-title">Sipariş Özeti</h3>
              
              <div className="summary-divider"></div>

              <div className="summary-row total">
                <span>Toplam</span>
                <span className="total-amount">{total.toFixed(2)}₺</span>
              </div>

              <button className="btn-checkout" onClick={handleCheckout}>
                Ödemeye Geç
              </button>

              {isGuest && (
                <div className="guest-info">
                  <p>
                    💡 Üye olmadan sipariş verebilirsiniz. Sipariş bilgileri
                    e-posta adresinize gönderilecektir.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default CartPage;