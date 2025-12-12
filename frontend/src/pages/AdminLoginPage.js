// src/pages/AdminLoginPage.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import "./AdminLoginPage.css";

function AdminLoginPage() {
  const [email, setEmail] = useState("admin@test.com");
  const [password, setPassword] = useState("Admin123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", {
        userNameOrEmail: email,
        password: password,
      });

      const token = res.data.token || res.data.accessToken;

      if (!token) {
        setError("Sunucudan token dönmedi. Login response'unu kontrol et.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("userName", res.data.userName || email);
      localStorage.setItem("role", "Admin");

      navigate("/admin");
    } catch (err) {
      console.error("LOGIN ERROR", err.response?.data || err.message);
      setError("Giriş başarısız. Bilgileri kontrol et.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-logo">🛍️ E-Ticaret Admin</div>
          <h2>Admin Giriş</h2>
        </div>

        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label>Email veya Kullanıcı Adı</label>
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
          />

          <label>Şifre</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
          />

          {error && <div className="error-message">{error}</div>}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLoginPage;
