import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/client";
import CustomerTopNav from "../components/CustomerTopNav";
import Footer from "../components/Footer";
import "./OrdersPage.css";

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoadingList(true);
        setError("");
        const res = await api.get("/Orders");
        setOrders(res.data);
      } catch (err) {
        console.error(err);
        setError("Siparişler yüklenirken bir hata oluştu.");
      } finally {
        setLoadingList(false);
      }
    };

    fetchOrders();
  }, []);

  const loadOrderDetail = async (id) => {
    try {
      setLoadingDetail(true);
      setError("");
      setSelectedOrder(null);

      const res = await api.get(`/Orders/${id}`);
      setSelectedOrder(res.data);
    } catch (err) {
      console.error(err);
      setError("Sipariş detayı yüklenirken bir hata oluştu.");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const getStatusText = (status) => {
    if (!status) return "";

    const normalized = status.toUpperCase();

    const statusMap = {
      PENDING: "Beklemede",
      PROCESSING: "Hazırlanıyor",
      SHIPPED: "Kargoda",
      DELIVERED: "Teslim Edildi",
      COMPLETED: "Tamamlandı",
      CANCELLED: "İptal Edildi",
    };

    return statusMap[normalized] || status;
  };

  const getStatusClass = (status) => {
    if (!status) return "pending";

    const normalized = status.toUpperCase();

    if (["COMPLETED", "DELIVERED"].includes(normalized)) return "completed";
    if (["CANCELLED"].includes(normalized)) return "cancelled";

    return "pending";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="orders-page">
      <CustomerTopNav />
      
      <div className="orders-container">
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {loadingList ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Siparişler yükleniyor...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h3>Henüz Siparişiniz Yok</h3>
            <p>Alışverişe başlayarak ilk siparişinizi oluşturun</p>
            <button className="btn-shopping" onClick={() => navigate("/products")}>
              Alışverişe Başla
            </button>
          </div>
        ) : (
          <div className="orders-layout">
            {/* Left: Orders List */}
            <div className="orders-list-section">
              <div className="list-header">
                <h3>Tüm Siparişler</h3>
                <span className="orders-count">{orders.length} Sipariş</span>
              </div>
              <div className="orders-list">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className={`order-card ${
                      selectedOrder?.id === o.id ? "active" : ""
                    }`}
                    onClick={() => loadOrderDetail(o.id)}
                  >
                    <div className="order-card-header">
                      <span className="order-number">Sipariş #{o.id}</span>
                      <span className={`status-badge ${getStatusClass(o.status)}`}>
                        {getStatusText(o.status)}
                      </span>
                    </div>
                    <div className="order-card-body">
                      <div className="order-price">{o.totalPrice}₺</div>
                      {o.createdAt && (
                        <div className="order-date">{formatDate(o.createdAt)}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Order Detail */}
            <div className="order-detail-section">
              {loadingDetail ? (
                <div className="loading-detail">
                  <div className="spinner"></div>
                  <p>Detay yükleniyor...</p>
                </div>
              ) : selectedOrder ? (
                <div className="detail-content">
                  <div className="detail-header">
                    <h3>Sipariş Detayı #{selectedOrder.id}</h3>
                    <span className={`status-badge ${getStatusClass(selectedOrder.status)}`}>
                      {getStatusText(selectedOrder.status)}
                    </span>
                  </div>

                  <div className="detail-info">
                    {selectedOrder.createdAt && (
                      <div className="info-row">
                        <span className="info-label">📅 Sipariş Tarihi:</span>
                        <span className="info-value">{formatDate(selectedOrder.createdAt)}</span>
                      </div>
                    )}
                    <div className="info-row">
                      <span className="info-label">📍 Teslimat Adresi:</span>
                      <span className="info-value">{selectedOrder.shippingAddress}</span>
                    </div>
                  </div>

                  <div className="items-section">
                    <h4>Sipariş Ürünleri</h4>
                    <div className="items-list">
                      {selectedOrder.items?.map((item) => (
                        <div key={item.productId} className="item-row">
                          <div className="item-info">
                            <div className="item-name">{item.productName}</div>
                            <div className="item-quantity">
                              {item.quantity} adet × {item.unitPrice}₺
                            </div>
                          </div>
                          <div className="item-total">
                            {(item.quantity * item.unitPrice).toFixed(2)}₺
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="total-section">
                    <span className="total-label">Toplam Tutar</span>
                    <span className="total-amount">{selectedOrder.totalPrice}₺</span>
                  </div>
                </div>
              ) : (
                <div className="no-selection">
                  <div className="no-selection-icon">👈</div>
                  <p>Detayını görmek için bir sipariş seçin</p>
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

export default OrdersPage;