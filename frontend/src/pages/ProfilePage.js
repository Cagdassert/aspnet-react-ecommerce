import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import CustomerTopNav from "../components/CustomerTopNav";
import Footer from "../components/Footer";
import "./ProfilePage.css";

function ProfilePage() {
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const [title, setTitle] = useState("Ev");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      setInfo("");

      const [userRes, addrRes] = await Promise.all([
        api.get("/Users/me"),
        api.get("/Addresses"),
      ]);

      setUser(userRes.data);
      setAddresses(addrRes.data || []);
    } catch (err) {
      console.error(err);
      setError("Profil bilgileri yüklenirken bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleCreateAddress = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!fullName.trim() || !addressLine.trim() || !city.trim()) {
      setError("Ad soyad, şehir ve adres alanları zorunludur.");
      return;
    }

    try {
      setSaving(true);

      await api.post("/Addresses", {
        title,
        fullName,
        phone,
        city,
        district,
        addressLine,
        isDefault,
      });

      setInfo("Adres başarıyla kaydedildi.");
      
      setTitle("Ev");
      setFullName("");
      setPhone("");
      setCity("");
      setDistrict("");
      setAddressLine("");
      setIsDefault(false);

      fetchData();
    } catch (err) {
      console.error(err);
      const backendMessage =
        err.response?.data?.message || err.response?.data || "";
      setError(backendMessage || "Adres kaydedilirken bir hata oluştu.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm("Adresi silmek istediğinize emin misiniz?")) return;

    try {
      await api.delete(`/Addresses/${id}`);
      setInfo("Adres başarıyla silindi.");
      fetchData();
    } catch (err) {
      console.error(err);
      setError("Adres silinirken bir hata oluştu.");
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await api.post(`/Addresses/${id}/set-default`);
      setInfo("Varsayılan adres güncellendi.");
      fetchData();
    } catch (err) {
      console.error(err);
      setError("Varsayılan adres ayarlanırken bir hata oluştu.");
    }
  };

  return (
    <div className="profile-page">
      <CustomerTopNav />
      
      <div className="profile-container">
        <h2 className="profile-page-title">Profilim</h2>

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}
        {info && (
          <div className="info-message">
            <span className="info-icon">✓</span>
            {info}
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Profil yükleniyor...</p>
          </div>
        ) : (
          <div className="profile-layout">
            {/* Left: User Info */}
            <div className="user-info-section">
              <h3>Kullanıcı Bilgileri</h3>
              {user ? (
                <div className="user-details">
                  <div className="info-row">
                    <span className="info-label">Kullanıcı Adı:</span>
                    <span className="info-value">{user.userName}</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">E-posta:</span>
                    <span className="info-value">{user.email}</span>
                  </div>
                  
                  <button
                    className="btn-view-orders"
                    onClick={() => navigate("/orders")}
                  >
                    Siparişlerimi Gör
                  </button>
                </div>
              ) : (
                <p className="no-data">Kullanıcı bilgisi bulunamadı.</p>
              )}
            </div>

            {/* Right: Addresses */}
            <div className="addresses-section">
              <h3>Adreslerim</h3>

              {addresses.length === 0 ? (
                <p className="no-data">Henüz kayıtlı adresiniz yok.</p>
              ) : (
                <div className="addresses-list">
                  {addresses.map((a) => (
                    <div key={a.id} className="address-card">
                      <div className="address-header">
                        <span className="address-title">{a.title}</span>
                        {a.isDefault && (
                          <span className="default-badge">Varsayılan</span>
                        )}
                      </div>
                      <div className="address-body">
                        <div className="address-line">{a.fullName} • {a.phone}</div>
                        <div className="address-line">{a.city} / {a.district}</div>
                        <div className="address-line">{a.addressLine}</div>
                      </div>
                      <div className="address-actions">
                        {!a.isDefault && (
                          <button
                            className="btn-address"
                            onClick={() => handleSetDefault(a.id)}
                          >
                            Varsayılan Yap
                          </button>
                        )}
                        <button
                          className="btn-address delete"
                          onClick={() => handleDeleteAddress(a.id)}
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="address-divider"></div>

              {/* New Address Form */}
              <h4 className="form-section-title">Yeni Adres Ekle</h4>
              <form onSubmit={handleCreateAddress} className="address-form">
                <div className="form-group">
                  <label htmlFor="title">Başlık</label>
                  <input
                    id="title"
                    type="text"
                    className="form-input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ev, İş, vb."
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="fullName">Ad Soyad *</label>
                  <input
                    id="fullName"
                    type="text"
                    className="form-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Adınız ve soyadınız"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Telefon</label>
                  <input
                    id="phone"
                    type="tel"
                    className="form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0555 555 55 55"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="city">Şehir *</label>
                    <input
                      id="city"
                      type="text"
                      className="form-input"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="İstanbul"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="district">İlçe</label>
                    <input
                      id="district"
                      type="text"
                      className="form-input"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="Kadıköy"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="addressLine">Adres Satırı *</label>
                  <textarea
                    id="addressLine"
                    className="form-input form-textarea"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="Mahalle, sokak, bina no, daire no..."
                    required
                    rows="3"
                  />
                </div>

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                  />
                  <span>Varsayılan adres olsun</span>
                </label>

                <button type="submit" className="btn-submit" disabled={saving}>
                  {saving ? "Kaydediliyor..." : "Adres Ekle"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default ProfilePage;