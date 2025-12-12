// frontend/src/pages/AdminUsersPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import "./AdminUsersPage.css";
import AdminTopNav from "../components/AdminTopNav";

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/Users");
        setUsers(res.data || []);
        applyFilter(res.data || [], roleFilter, search);
      } catch (err) {
        console.error(err);
        setError("Kullanıcılar yüklenirken hata oluştu.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyFilter = (list, role, searchTerm) => {
    let result = [...list];

    if (role !== "ALL") {
      result = result.filter((u) => (u.role || "").toUpperCase() === role);
    }

    if (searchTerm.trim()) {
      const s = searchTerm.trim().toLowerCase();
      result = result.filter((u) => {
        const userName = (u.userName || "").toLowerCase();
        const email = (u.email || "").toLowerCase();
        return userName.includes(s) || email.includes(s);
      });
    }

    setFilteredUsers(result);
  };

  const handleRoleFilterChange = (e) => {
    const newRole = e.target.value;
    setRoleFilter(newRole);
    applyFilter(users, newRole, search);
  };

  const handleSearchChange = (e) => {
    const newSearch = e.target.value;
    setSearch(newSearch);
    applyFilter(users, roleFilter, newSearch);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("role");
    navigate("/admin/login");
  };

  return (
    <div className="admin-users-container">
      <AdminTopNav />

      {error && <div className="error-message">{error}</div>}

      <div className="admin-users-card">
        <div className="admin-users-header">
          <h3>Kullanıcılar</h3>
          <div className="admin-users-filters">
            <input
              type="text"
              placeholder="Kullanıcı adı veya e-posta ara..."
              className="admin-search-input"
              value={search}
              onChange={handleSearchChange}
            />
            <select
              className="admin-role-filter"
              value={roleFilter}
              onChange={handleRoleFilterChange}
            >
              <option value="ALL">Tüm Roller</option>
              <option value="USER">Kullanıcı</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="admin-users-loading">Yükleniyor...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="admin-users-empty">Kullanıcı bulunamadı.</p>
        ) : (
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Kullanıcı Adı</th>
                <th>E-posta</th>
                <th>Rol</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>#{user.id}</td>
                  <td>{user.userName}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge role-${(user.role || "user").toLowerCase()}`}>
                      {user.role || "User"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="admin-users-footer">
          <p>Toplam: <strong>{filteredUsers.length}</strong> kullanıcı</p>
        </div>
      </div>
    </div>
  );
}

export default AdminUsersPage;
