// frontend/src/pages/AdminStatsPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import "./AdminStatsPage.css";
import AdminTopNav from "../components/AdminTopNav";

function AdminStatsPage() {
  const [stats, setStats] = useState({
    dailyStats: [],
    weeklyStats: [],
    monthlyStats: [],
    totalRevenue: 0,
    totalOrders: 0,
    completedOrders: 0,
    totalCustomers: 0,
  });

  const [timeRange, setTimeRange] = useState("monthly"); // daily, weekly, monthly
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/Orders/stats");
        setStats(res.data || {});
      } catch (err) {
        console.error(err);
        setError("İstatistikler yüklenirken hata oluştu.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("role");
    navigate("/admin/login");
  };

  const getChartData = () => {
    let data = [];
    let label = "";

    if (timeRange === "daily") {
      data = stats.dailyStats || [];
      label = "Günlük Satışlar";
    } else if (timeRange === "weekly") {
      data = stats.weeklyStats || [];
      label = "Haftalık Satışlar";
    } else {
      data = stats.monthlyStats || [];
      label = "Aylık Satışlar";
    }

    return { data, label };
  };

  const { data: chartData, label: chartLabel } = getChartData();

  // Basit ASCII bar chart
  const renderBarChart = () => {
    if (!chartData || chartData.length === 0) {
      return <p className="chart-empty">Veri bulunamadı.</p>;
    }

    const maxValue = Math.max(...chartData.map((d) => d.revenue || 0));
    const scale = 200 / (maxValue || 1);

    return (
      <div className="bar-chart">
        {chartData.map((item, idx) => (
          <div key={idx} className="bar-item">
            <div className="bar-label">
              <span>{item.period}</span>
            </div>
            <div className="bar-container">
              <div
                className="bar"
                style={{ width: `${(item.revenue || 0) * scale}px` }}
              >
                <span className="bar-value">₺{(item.revenue || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="admin-stats-container">
      <AdminTopNav />

      {error && <div className="error-message">{error}</div>}

      {/* KPI KARTLARı */}
      <div className="kpi-cards">
        <div className="kpi-card">
          <div className="kpi-icon">💰</div>
          <div className="kpi-content">
            <p className="kpi-label">Toplam Gelir</p>
            <h3 className="kpi-value">₺{(stats.totalRevenue || 0).toFixed(2)}</h3>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">📦</div>
          <div className="kpi-content">
            <p className="kpi-label">Toplam Siparişler</p>
            <h3 className="kpi-value">{stats.totalOrders || 0}</h3>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">✅</div>
          <div className="kpi-content">
            <p className="kpi-label">Tamamlanan Siparişler</p>
            <h3 className="kpi-value">{stats.completedOrders || 0}</h3>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon">👥</div>
          <div className="kpi-content">
            <p className="kpi-label">Müşteri Sayısı</p>
            <h3 className="kpi-value">{stats.totalCustomers || 0}</h3>
          </div>
        </div>
      </div>

      {/* GRAF VE FİLTRE */}
      <div className="stats-card">
        <div className="stats-header">
          <h3>{chartLabel}</h3>
          <div className="time-range-filter">
            <button
              className={`filter-btn ${timeRange === "daily" ? "active" : ""}`}
              onClick={() => setTimeRange("daily")}
            >
              Günlük
            </button>
            <button
              className={`filter-btn ${timeRange === "weekly" ? "active" : ""}`}
              onClick={() => setTimeRange("weekly")}
            >
              Haftalık
            </button>
            <button
              className={`filter-btn ${timeRange === "monthly" ? "active" : ""}`}
              onClick={() => setTimeRange("monthly")}
            >
              Aylık
            </button>
          </div>
        </div>

        {loading ? (
          <p className="chart-loading">Yükleniyor...</p>
        ) : (
          renderBarChart()
        )}
      </div>

      {/* DETAYLI TABLO */}
      <div className="stats-card">
        <h3>Detaylı Rapor</h3>
        {chartData && chartData.length > 0 ? (
          <table className="stats-table">
            <thead>
              <tr>
                <th>Dönem</th>
                <th>Sipariş Sayısı</th>
                <th>Toplam Gelir</th>
                <th>Ortalama Sipariş</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.period}</td>
                  <td>{item.orderCount || 0}</td>
                  <td>₺{(item.revenue || 0).toFixed(2)}</td>
                  <td>
                    ₺
                    {(
                      (item.revenue || 0) / (item.orderCount || 1)
                    ).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="chart-empty">Detaylı veri bulunamadı.</p>
        )}
      </div>
    </div>
  );
}

export default AdminStatsPage;
