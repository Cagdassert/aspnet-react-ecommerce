// frontend/src/pages/OrderSuccessPage.js
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CustomerTopNav from "../components/CustomerTopNav";
import Footer from "../components/Footer";
import "./OrderSuccessPage.css";

function OrderSuccessPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="order-success-page">
      <CustomerTopNav />

      <div className="order-success-container">
        <div className="success-card">
          {/* Green Checkmark */}
          <div className="success-icon">✓</div>

          {/* Success Message */}
          <h1 className="success-title">Siparişiniz Başarıyla Oluşturuldu!</h1>

          <p className="success-message">
            Siparişiniz alındı ve hazırlanmaya başlandı. Aşağıdaki sipariş numarası ile takip edebilirsiniz.
          </p>

          {/* Order Number */}
          <div className="order-number-box">
            <label className="order-label">Sipariş Numarası</label>
            <div className="order-number">{orderId}</div>
            <button
              className="copy-button"
              onClick={() => {
                navigator.clipboard.writeText(orderId);
                alert("Sipariş numarası kopyalandı!");
              }}
            >
              📋 Kopyala
            </button>
          </div>

          {/* Info Text */}
          <div className="info-section">
            <p className="info-text">
              📧 Sipariş detayları e-posta adresinize gönderildi.
            </p>
            <p className="info-text">
              🔍 Sipariş durumunu <strong>Sipariş Takibi</strong> bölümünden izleyebilirsiniz.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <button
              className="btn-continue"
              onClick={() => navigate("/products")}
            >
              Alışverişe Devam Et
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default OrderSuccessPage;
