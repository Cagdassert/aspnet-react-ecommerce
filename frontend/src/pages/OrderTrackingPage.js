// frontend/src/pages/OrderTrackingPage.js
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";
import CustomerTopNav from "../components/CustomerTopNav";
import Footer from "../components/Footer";
import "./OrderTrackingPage.css";

function OrderTrackingPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Sipariş takibi için giriş yapmanız gerekir.");
          setLoading(false);
          return;
        }

        const response = await api.get(`/Orders/${orderId}`);
        setOrder(response.data);
      } catch (err) {
        console.error(err);
        setError(
          "Sipariş bilgileri yüklenirken bir hata oluştu. Lütfen sipariş numarasını kontrol edin."
        );
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case "PENDING":
        return "pending";
      case "PROCESSING":
        return "processing";
      case "SHIPPED":
        return "shipped";
      case "DELIVERED":
        return "delivered";
      case "CANCELLED":
        return "cancelled";
      default:
        return "pending";
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      PENDING: "Bekleniyor",
      PROCESSING: "İşleniyor",
      SHIPPED: "Kargo Çıktı",
      DELIVERED: "Teslim Edildi",
      CANCELLED: "İptal Edildi",
    };
    return statusMap[status?.toUpperCase()] || status || "Biliniyor";
  };

  return (
    <div className="order-tracking-page">
      <CustomerTopNav />

      <div className="tracking-container">
        <h1 className="tracking-title">Sipariş Takibi</h1>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Sipariş bilgileri yükleniyor...</p>
          </div>
        ) : error ? (
          <div className="error-box">
            <p className="error-text">{error}</p>
          </div>
        ) : order ? (
          <div className="tracking-content">
            {/* Order Header */}
            <div className="order-header">
              <div className="header-item">
                <label>Sipariş Numarası</label>
                <p className="order-id">#{order.id || orderId}</p>
              </div>
              <div className="header-item">
                <label>Durumu</label>
                <p className={`order-status status-${getStatusColor(order.status)}`}>
                  {getStatusText(order.status)}
                </p>
              </div>
              <div className="header-item">
                <label>Toplam Tutar</label>
                <p className="order-total">
                  {(order.totalPrice || order.totalAmount || 0).toFixed(2)}₺
                </p>
              </div>
            </div>

            {/* Order Timeline */}
            <div className="order-timeline">
              <div className={`timeline-item ${order.status ? "active" : ""}`}>
                <div className="timeline-marker"></div>
                <div className="timeline-content">
                  <h3>Sipariş Alındı</h3>
                  <p>
                    {order.orderDate
                      ? new Date(order.orderDate).toLocaleDateString("tr-TR", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Tarih bilimiyor"}
                  </p>
                </div>
              </div>

              <div
                className={`timeline-item ${
                  ["PROCESSING", "SHIPPED", "DELIVERED"].includes(
                    order.status?.toUpperCase()
                  )
                    ? "active"
                    : ""
                }`}
              >
                <div className="timeline-marker"></div>
                <div className="timeline-content">
                  <h3>İşleniyor</h3>
                  <p>Sipariş hazırlanıyor</p>
                </div>
              </div>

              <div
                className={`timeline-item ${
                  ["SHIPPED", "DELIVERED"].includes(order.status?.toUpperCase())
                    ? "active"
                    : ""
                }`}
              >
                <div className="timeline-marker"></div>
                <div className="timeline-content">
                  <h3>Kargo Çıktı</h3>
                  <p>Yolda</p>
                </div>
              </div>

              <div
                className={`timeline-item ${
                  order.status?.toUpperCase() === "DELIVERED" ? "active" : ""
                }`}
              >
                <div className="timeline-marker"></div>
                <div className="timeline-content">
                  <h3>Teslim Edildi</h3>
                  <p>Siparişiniz teslim edildi</p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            {order.items && order.items.length > 0 && (
              <div className="order-items-section">
                <h2 className="section-title">Sipariş Ürünleri</h2>
                <div className="items-list">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="item-card">
                      <div className="item-info">
                        <h4 className="item-name">{item.productName}</h4>
                        <p className="item-details">
                          <span>{item.quantity} adet</span>
                          <span className="separator">•</span>
                          <span>{(item.unitPrice || item.price || 0).toFixed(2)}₺</span>
                        </p>
                      </div>
                      <div className="item-total">
                        {(
                          (item.unitPrice || item.price || 0) * (item.quantity || 1)
                        ).toFixed(2)}
                        ₺
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Shipping Address */}
            {order.shippingAddress && (
              <div className="shipping-section">
                <h2 className="section-title">Teslimat Adresi</h2>
                <div className="address-box">
                  {order.shippingAddress.split("\n").map((line, idx) => (
                    <p key={idx}>{line}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="error-box">
            <p className="error-text">Sipariş bulunamadı.</p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default OrderTrackingPage;
