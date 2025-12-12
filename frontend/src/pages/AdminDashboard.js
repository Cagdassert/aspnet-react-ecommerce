// src/pages/AdminDashboard.js
import React from "react";
import { Link } from "react-router-dom";
import AdminTopNav from "../components/AdminTopNav";
import "./AdminDashboard.css";

function AdminDashboard() {
  const userName = localStorage.getItem("userName");
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("role");
    window.location.href = "/admin/login";
  };

  return (
    <div className="admin-dashboard">
      <AdminTopNav />

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-welcome">
          <h1>Admin Panel'e Hoş Geldiniz</h1>
          <p>Ürünleri ve siparişleri buradan yönetebilirsiniz</p>
        </div>

        <div className="admin-cards">
          <Link to="/admin/products" className="admin-card products">
            <div className="card-icon">📦</div>
            <h3>Ürün Yönetimi</h3>
            <p>Ürün ekle, düzenle ve sil</p>
          </Link>

          <Link to="/admin/orders" className="admin-card orders">
            <div className="card-icon">📋</div>
            <h3>Sipariş Yönetimi</h3>
            <p>Siparişleri görüntüle ve yönet</p>
          </Link>

          <Link to="/admin/stats" className="admin-card stats">
            <div className="card-icon">📊</div>
            <h3>İstatistikler</h3>
            <p>Satış raporlarını görüntüle</p>
          </Link>

          <Link to="/admin/users" className="admin-card users">
            <div className="card-icon">👥</div>
            <h3>Kullanıcılar</h3>
            <p>Kullanıcı listesini görüntüle</p>
          </Link>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;