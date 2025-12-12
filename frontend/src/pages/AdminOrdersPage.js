// frontend/src/pages/AdminOrdersPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import "./AdminOrdersPage.css";
import AdminTopNav from "../components/AdminTopNav";

const STATUS_OPTIONS = ["PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELLED"];
const STATUS_LABELS = {
  PENDING: "Beklemede",
  PAID: "Ödendi",
  SHIPPED: "Kargoda",
  COMPLETED: "Tamamlandı",
  CANCELLED: "İptal"
};

function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const navigate = useNavigate();

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get("/orders/admin");
      const data = res.data || [];
      setOrders(data);
      applyFilter(data, statusFilter, search);
    } catch (err) {
      console.error(err);
      alert("Siparişleri çekerken hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyFilter = (list, status, searchTerm) => {
    let result = [...list];
    if (status !== "ALL") {
      result = result.filter((o) => (o.status || "").toUpperCase() === status);
    }
    if (searchTerm.trim()) {
      const s = searchTerm.trim().toLowerCase();
      result = result.filter((o) => {
        const name = (o.userName || o.guestName || "").toLowerCase();
        const email = (o.email || o.guestEmail || "").toLowerCase();
        const phone = (o.guestPhone || "").toLowerCase();
        const idMatch = String(o.id || "").includes(s);
        return idMatch || name.includes(s) || email.includes(s) || phone.includes(s);
      });
    }
    setFilteredOrders(result);
  };

  useEffect(() => {
    applyFilter(orders, statusFilter, search);
  }, [orders, statusFilter, search]);

  const updateStatus = async (id, newStatus) => {
    if (!newStatus) return;
    if (!window.confirm(`#${id} numaralı siparişin durumunu '${newStatus}' yap?`)) return;
    try {
      setUpdatingId(id);
      await api.put(`/orders/${id}/status`, { status: newStatus });
      await fetchOrders();
    } catch (err) {
      console.error(err);
      alert("Durum güncellenemedi.");
    } finally {
      setUpdatingId(null);
    }
  };

  const formatStatus = (status) => (status || "").toUpperCase();
  const formatDate = (o) => {
    const d = o.orderDate || o.createdAt;
    if (!d) return "-";
    return new Date(d).toLocaleString();
  };

  return (
    <div className="admin-orders-page">
      <AdminTopNav />
      <div className="admin-orders-container">
        <div className="admin-orders-header">
          <h1>Siparişler</h1>
        </div>
        <div className="admin-orders-filters">
          <input
            type="text"
            placeholder="Ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-orders-search"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-orders-status-filter"
          >
            <option value="ALL">Tüm</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>{STATUS_LABELS[st]}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div>Yükleniyor...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-orders-empty">Sipariş bulunamadı.</div>
        ) : (
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Müşteri</th>
                <th>İletişim</th>
                <th>Tutar</th>
                <th>Durum</th>
                <th>Tarih</th>
                <th>Adres</th>
                <th>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((o) => {
                const status = formatStatus(o.status);
                const total = o.totalPrice ?? o.totalAmount ?? 0;
                const isGuest = o.isGuest;
                const displayName = (isGuest ? o.guestName : o.userName) || (isGuest ? "Misafir" : "Kullanıcı");
                const displayEmail = o.email || o.guestEmail || "-";
                const displayPhone = o.guestPhone || "-";

                return (
                  <React.Fragment key={o.id}>
                    <tr>
                      <td>#{o.id}</td>
                      <td>
                        <div className="admin-orders-customer">
                          <span className="customer-name">{displayName}</span>
                          {isGuest && <span className="customer-tag">Misafir</span>}
                        </div>
                      </td>
                      <td>
                        <div className="admin-orders-contact">
                          <div>{displayEmail}</div>
                          <div className="contact-phone">{displayPhone}</div>
                        </div>
                      </td>
                      <td>{total.toFixed(2)}₺</td>
                      <td>
                        <span className={`status-badge status-${status.toLowerCase()}`}>
                          {STATUS_LABELS[status] || status}
                        </span>
                      </td>
                      <td>{formatDate(o)}</td>
                      <td>
                        <div
                          className="admin-orders-address"
                          title={o.shippingAddress || ""}
                        >
                          {o.shippingAddress || "-"}
                        </div>
                      </td>
                      <td>
                        <div className="status-actions">
                          <select
                            className="status-select"
                            value={status}
                            onChange={(e) => updateStatus(o.id, e.target.value)}
                            disabled={updatingId === o.id}
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>{STATUS_LABELS[st]}</option>
                            ))}
                          </select>
                          <button
                            className="status-cancel-btn"
                            onClick={() => updateStatus(o.id, "CANCELLED")}
                            disabled={updatingId === o.id || status === "CANCELLED"}
                          >
                            İptal
                          </button>
                          <button
                            className="expand-btn"
                            onClick={() => setExpandedOrderId(expandedOrderId === o.id ? null : o.id)}
                            title="Detayları göster"
                          >
                            {expandedOrderId === o.id ? "▼" : "▶"}
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedOrderId === o.id && (
                      <tr className="order-details-row">
                        <td colSpan="8">
                          <div className="order-items-details">
                            {o.items && o.items.length > 0 && (
                              <>
                                <h4>Sipariş Ürünleri</h4>
                                <table className="items-table">
                                  <thead>
                                    <tr>
                                      <th>Ürün</th>
                                      <th>Miktar</th>
                                      <th>Fiyat</th>
                                      <th>Toplam</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {o.items.map((item, idx) => (
                                      <tr key={idx}>
                                        <td>{item.productName || "-"}</td>
                                        <td>{item.quantity}</td>
                                        <td>{(item.unitPrice || item.price || 0).toFixed(2)}₺</td>
                                        <td>{((item.unitPrice || item.price || 0) * item.quantity).toFixed(2)}₺</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </>
                            )}
                            <div className="order-address-details">
                              <h4>Teslimat Adresi</h4>
                              <div className="full-address">
                                {o.shippingAddress || "-"}
                              </div>
                              <button
                                className="copy-address-btn"
                                onClick={() => navigator.clipboard.writeText(o.shippingAddress || "")}
                              >
                                Adresi Kopyala
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminOrdersPage;
