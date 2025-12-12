import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import CustomerTopNav from "../components/CustomerTopNav";
import "./LoginPage.css";

function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/Auth/login", {
        userNameOrEmail: identifier,
        password: password,
      });

      console.log("Login response:", res.data);

      const token = res.data.token || res.data.Token;
      if (!token) {
        throw new Error("Token bulunamadı");
      }

      localStorage.setItem("token", token);

      navigate("/orders");
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        "Giriş başarısız. Kullanıcı adı / email veya şifre yanlış olabilir."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      <CustomerTopNav />
      <div className="login-page">
        <div className="login-container">
          {/* Logo Area */}
          <div className="logo-section">
          <div className="logo-placeholder">
            <img src="/safillayla-logo.svg" alt="Safılayla" className="auth-logo" />
          </div>
        </div>

        <div className="login-card">
          <div className="login-header">
            <h2>Hoş Geldiniz</h2>
            <p>Devam etmek için giriş yapın</p>
          </div>

          {error && (
            <div className="error-box">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="identifier">Kullanıcı Adı veya Email</label>
              <input
                id="identifier"
                type="text"
                className="form-input"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="kullaniciadi@example.com"
                required
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Şifre</label>
              <input
                id="password"
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
            </button>
          </form>

          <div className="register-link">
            Hesabın yok mu? <Link to="/register">Kayıt Ol</Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

export default LoginPage;