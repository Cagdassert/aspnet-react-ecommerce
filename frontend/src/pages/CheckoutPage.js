// frontend/src/pages/CheckoutPage.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { getGuestCart, clearGuestCart } from "../utils/guestCartManager";
import CustomerTopNav from "../components/CustomerTopNav";
import Footer from "../components/Footer";
import "./CheckoutPage.css";

function CheckoutPage() {
  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isGuest, setIsGuest] = useState(false);

  // Yeni adres ekleme durumu
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    title: "",
    fullName: "",
    phone: "",
    city: "",
    district: "",
    addressLine: "",
  });

  // Misafir sipariş bilgileri
  const [guestInfo, setGuestInfo] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    district: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      // Token yoksa misafir kullanıcı
      setIsGuest(true);
      const guestCart = getGuestCart();
      setCart(guestCart);
    } else {
      // Token varsa kayıtlı kullanıcı
      setIsGuest(false);
      fetchUserData();
    }
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const [cartRes, addressRes] = await Promise.all([
        api.get("/Cart"),
        api.get("/Addresses"),
      ]);

      setCart(cartRes.data.items || []);
      setAddresses(addressRes.data || []);

      // Varsayılan adresi seç
      const defaultAddr = addressRes.data.find((a) => a.isDefault);
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
      } else if (addressRes.data.length > 0) {
        setSelectedAddressId(addressRes.data[0].id);
      }
    } catch (err) {
      console.error(err);
      setError("Veriler yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  // Eski/bozuk datalara karşı daha güvenli total hesabı
  const calculateTotal = () => {
    return cart.reduce((sum, item) => {
      const price = Number(item.unitPrice ?? item.price ?? 0);
      const quantity = Number(item.quantity ?? 0);
      return sum + price * quantity;
    }, 0);
  };

  // -------------------- Misafir Checkout --------------------
  const handleGuestCheckout = async () => {
    if (
      !guestInfo.fullName ||
      !guestInfo.email ||
      !guestInfo.phone ||
      !guestInfo.address
    ) {
      setError("Lütfen tüm zorunlu alanları doldurun.");
      return;
    }

    if (!cart || cart.length === 0) {
      setError("Sepetiniz boş.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // unitPrice yoksa price'a, o da yoksa 0'a düş
      const orderItems = cart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice ?? item.price ?? 0),
      }));

      const fullAddress = `${guestInfo.fullName}\n${guestInfo.phone}\n${guestInfo.address}\n${guestInfo.district}, ${guestInfo.city}`;

      const response = await api.post("/Orders/guest", {
        items: orderItems,
        shippingAddress: fullAddress,
        guestEmail: guestInfo.email,
        guestName: guestInfo.fullName,
        guestPhone: guestInfo.phone,
      });

      clearGuestCart();
      const orderId = response.data?.id;
      navigate(`/order-success/${orderId}`);
    } catch (err) {
      console.error(err);
      const backendMessage =
        err.response?.data?.message || err.response?.data || err.message;

      setError(
        typeof backendMessage === "string"
          ? backendMessage
          : "Sipariş oluşturulurken bir hata oluştu."
      );
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Kayıtlı Kullanıcı Checkout --------------------
  const handleUserCheckout = async () => {
    if (!selectedAddressId) {
      setError("Lütfen bir adres seçin.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/Orders", {
        addressId: selectedAddressId,
      });

      const orderId = response.data?.id;
      navigate(`/order-success/${orderId}`);
    } catch (err) {
      console.error(err);
      const backendMessage =
        err.response?.data?.message || err.response?.data || err.message;

      setError(
        typeof backendMessage === "string"
          ? backendMessage
          : "Sipariş oluşturulurken bir hata oluştu."
      );
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Yeni Adres Ekle --------------------
  const handleAddNewAddress = async () => {
    if (
      !newAddress.title ||
      !newAddress.fullName ||
      !newAddress.phone ||
      !newAddress.city ||
      !newAddress.addressLine
    ) {
      setError("Lütfen yeni adres için gerekli alanları doldurun.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await api.post("/Addresses", newAddress);

      const created = res.data;
      // Yeni adresi listeye ekle ve seç
      setAddresses([...addresses, created]);
      setSelectedAddressId(created.id);

      // Formu temizle & kapat
      setNewAddress({
        title: "",
        fullName: "",
        phone: "",
        city: "",
        district: "",
        addressLine: "",
      });
      setShowNewAddressForm(false);
    } catch (err) {
      console.error(err);
      const backendMessage =
        err.response?.data?.message || err.response?.data || err.message;

      setError(
        typeof backendMessage === "string"
          ? backendMessage
          : "Adres eklenirken bir hata oluştu."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLoginRedirect = () => {
    navigate("/login", { state: { from: "/checkout" } });
  };

  if (loading && !isGuest)
    return <div className="loading-text">Yükleniyor...</div>;

  return (
    <div className="checkout-page">
      <CustomerTopNav />
      
      <div className="checkout-container">
        <div className="checkout-header">
          <h2 className="checkout-title">Ödeme</h2>
        <button className="back-button" onClick={() => navigate("/cart")}>
          ← Sepete Dön
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {cart.length === 0 ? (
        <div className="empty-cart">
          <p>Sepetiniz boş.</p>
          <button onClick={() => navigate("/products")}>
            Alışverişe Başla
          </button>
        </div>
      ) : (
        <div className="checkout-content">
          {/* Sol: Sipariş Özeti */}
          <div className="order-summary-card">
            <h3 className="card-title">Sipariş Özeti</h3>
            <ul className="checkout-items">
              {cart.map((item) => {
                const price = Number(item.unitPrice ?? item.price ?? 0);
                const quantity = Number(item.quantity ?? 0);

                return (
                  <li key={item.productId} className="checkout-item">
                    <div className="item-info">
                      <div className="item-name">
                        {item.productName || "Ürün"}
                      </div>
                      <div className="item-details">
                        {quantity} adet × {price}₺
                      </div>
                    </div>
                    <div className="item-total">
                      {(quantity * price).toFixed(2)}₺
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="total-section">
              <span className="total-label">Toplam Tutar</span>
              <span className="total-value">
                {calculateTotal().toFixed(2)}₺
              </span>
            </div>
          </div>

          {/* Sağ: Adres veya Misafir Bilgileri */}
          <div className="address-card">
            {isGuest ? (
              <>
                <h3 className="card-title">Teslimat Bilgileri</h3>
                <div className="guest-notice">
                  <p>Misafir olarak sipariş veriyorsunuz.</p>
                  <button
                    className="login-prompt-button"
                    onClick={handleLoginRedirect}
                  >
                    Giriş Yap ve Sipariş Takibi Yap
                  </button>
                </div>

                <form className="guest-form">
                  <div className="form-group">
                    <label>Ad Soyad *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={guestInfo.fullName}
                      onChange={(e) =>
                        setGuestInfo({
                          ...guestInfo,
                          fullName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      className="form-input"
                      value={guestInfo.email}
                      onChange={(e) =>
                        setGuestInfo({ ...guestInfo, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Telefon *</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={guestInfo.phone}
                      onChange={(e) =>
                        setGuestInfo({ ...guestInfo, phone: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Şehir *</label>
                      <input
                        type="text"
                        className="form-input"
                        value={guestInfo.city}
                        onChange={(e) =>
                          setGuestInfo({ ...guestInfo, city: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>İlçe</label>
                      <input
                        type="text"
                        className="form-input"
                        value={guestInfo.district}
                        onChange={(e) =>
                          setGuestInfo({
                            ...guestInfo,
                            district: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Adres *</label>
                    <textarea
                      className="form-input"
                      rows={3}
                      value={guestInfo.address}
                      onChange={(e) =>
                        setGuestInfo({ ...guestInfo, address: e.target.value })
                      }
                      required
                    />
                  </div>
                </form>

                <button
                  className="checkout-button"
                  onClick={handleGuestCheckout}
                  disabled={loading}
                >
                  {loading ? "İşleniyor..." : "Siparişi Tamamla"}
                </button>
              </>
            ) : (
              <>
                <h3 className="card-title">Teslimat Adresi</h3>

                {/* Yeni adres ekle butonu */}
                <button
                  className="add-address-button"
                  type="button"
                  onClick={() =>
                    setShowNewAddressForm((prev) => !prev)
                  }
                >
                  + Yeni Adres Ekle
                </button>

                {/* Kayıtlı adresler */}
                {addresses.length === 0 ? (
                  <div className="no-address">
                    <p>Kayıtlı adresiniz yok.</p>
                    <p className="no-address-hint">
                      Aşağıdan yeni adres ekleyebilirsiniz.
                    </p>
                  </div>
                ) : (
                  <ul className="address-list">
                    {addresses.map((addr) => (
                      <li
                        key={addr.id}
                        className={`address-option ${
                          selectedAddressId === addr.id ? "selected" : ""
                        }`}
                        onClick={() => setSelectedAddressId(addr.id)}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                        />
                        <div className="address-content">
                          <div className="address-title">{addr.title}</div>
                          <div className="address-details">
                            {addr.fullName} — {addr.phone}
                          </div>
                          <div className="address-details">
                            {addr.city} / {addr.district}
                          </div>
                          <div className="address-details">
                            {addr.addressLine}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Yeni adres formu */}
                {showNewAddressForm && (
                  <div className="new-address-form">
                    <h4>Yeni Adres Ekle</h4>

                    <input
                      type="text"
                      className="form-input"
                      placeholder="Adres Başlığı (Ev, İş...)"
                      value={newAddress.title}
                      onChange={(e) =>
                        setNewAddress({
                          ...newAddress,
                          title: e.target.value,
                        })
                      }
                    />

                    <input
                      type="text"
                      className="form-input"
                      placeholder="Ad Soyad"
                      value={newAddress.fullName}
                      onChange={(e) =>
                        setNewAddress({
                          ...newAddress,
                          fullName: e.target.value,
                        })
                      }
                    />

                    <input
                      type="text"
                      className="form-input"
                      placeholder="Telefon"
                      value={newAddress.phone}
                      onChange={(e) =>
                        setNewAddress({
                          ...newAddress,
                          phone: e.target.value,
                        })
                      }
                    />

                    <div className="form-row">
                      <div className="form-group">
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Şehir"
                          value={newAddress.city}
                          onChange={(e) =>
                            setNewAddress({
                              ...newAddress,
                              city: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="form-group">
                        <input
                          type="text"
                          className="form-input"
                          placeholder="İlçe"
                          value={newAddress.district}
                          onChange={(e) =>
                            setNewAddress({
                              ...newAddress,
                              district: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <textarea
                      className="form-input"
                      rows={3}
                      placeholder="Açık Adres"
                      value={newAddress.addressLine}
                      onChange={(e) =>
                        setNewAddress({
                          ...newAddress,
                          addressLine: e.target.value,
                        })
                      }
                    />

                    <button
                      className="checkout-button"
                      type="button"
                      onClick={handleAddNewAddress}
                      disabled={loading}
                    >
                      {loading
                        ? "Kaydediliyor..."
                        : "Adresi Kaydet ve Kullan"}
                    </button>
                  </div>
                )}

                <button
                  className="checkout-button"
                  onClick={handleUserCheckout}
                  disabled={loading || !selectedAddressId}
                >
                  {loading ? "İşleniyor..." : "Siparişi Tamamla"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
      </div>
      <Footer />
    </div>
  );
}

export default CheckoutPage;
