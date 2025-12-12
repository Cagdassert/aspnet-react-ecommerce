import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import CustomerTopNav from "../components/CustomerTopNav";
import "./RegisterPage.css";

function RegisterPage() {
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const getPasswordStrength = (pass) => {
    if (pass.length < 6) return { text: "Çok zayıf", class: "weak" };
    if (pass.length < 8) return { text: "Zayıf", class: "weak" };
    if (pass.length >= 8 && /[A-Z]/.test(pass) && /[0-9]/.test(pass)) {
      return { text: "Güçlü", class: "strong" };
    }
    return { text: "Orta", class: "medium" };
  };

  const passwordStrength = password ? getPasswordStrength(password) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (userName.length < 3) {
      setError("Kullanıcı adı en az 3 karakter olmalıdır.");
      return;
    }

    if (password.length < 6) {
      setError("Şifre en az 6 karakter olmalıdır.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Şifreler uyuşmuyor.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/Auth/register", {
        userName,
        email,
        password,
        confirmPassword,
      });

      navigate("/login", { 
        state: { message: "Kayıt başarılı! Giriş yapabilirsiniz." } 
      });
    } catch (err) {
      console.error(err);
      const errorMessage = 
        err.response?.data?.message || 
        err.response?.data?.errors?.[0] ||
        "Kayıt sırasında bir hata oluştu. Email adresi zaten kullanılıyor olabilir.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page-wrapper">
      <CustomerTopNav />
      <div className="register-page">
        <div className="register-container">
          {/* Logo Area */}
          <div className="logo-section">
          <div className="logo-placeholder">
            <img src="/safillayla-logo.svg" alt="Safılayla" className="auth-logo" />
          </div>
        </div>

        <div className="register-card">
          <div className="register-header">
            <h2>Hesap Oluştur</h2>
            <p>Yeni bir hesap oluşturmak için bilgilerinizi girin</p>
          </div>

          {error && (
            <div className="error-box">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="register-form">
            <div className="form-group">
              <label htmlFor="userName">Kullanıcı Adı</label>
              <input
                id="userName"
                type="text"
                className="form-input"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="kullaniciadi"
                required
                autoComplete="username"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Adresi</label>
              <input
                id="email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@email.com"
                required
                autoComplete="email"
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
                placeholder="En az 6 karakter"
                required
                autoComplete="new-password"
              />
              {passwordStrength && (
                <span className={`password-strength ${passwordStrength.class}`}>
                  Şifre Gücü: {passwordStrength.text}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Şifre Tekrar</label>
              <input
                id="confirmPassword"
                type="password"
                className={`form-input ${
                  confirmPassword && password !== confirmPassword ? "error" : ""
                }`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Şifrenizi tekrar girin"
                required
                autoComplete="new-password"
              />
              {confirmPassword && password !== confirmPassword && (
                <span className="password-strength weak">
                  Şifreler eşleşmiyor
                </span>
              )}
            </div>

            <button 
              type="submit" 
              className="btn-register" 
              disabled={loading || (password !== confirmPassword && confirmPassword)}
            >
              {loading ? "Kaydediliyor..." : "Kayıt Ol"}
            </button>
          </form>

          <div className="login-link">
            Zaten hesabın var mı? <Link to="/login">Giriş Yap</Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

export default RegisterPage;