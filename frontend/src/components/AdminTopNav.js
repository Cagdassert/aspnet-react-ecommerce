import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserNameFromToken } from '../utils/jwt';
import './AdminTopNav.css';

function AdminTopNav() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userName = getUserNameFromToken(token) || localStorage.getItem('userName') || 'Admin';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('role');
    navigate('/admin/login');
  };

  return (
    <div className="admin-top-nav">
      <div className="admin-top-left">
        <img src="/safillayla-logo.svg" alt="Saf Yayla" className="admin-logo-img" />
        <div className="admin-logo-text">Saf Yayla Admin</div>
      </div>
      <div className="admin-top-right">
        {userName && <span className="admin-user-info">{userName}</span>}
        <button className="btn-admin-nav" onClick={() => navigate('/admin')}>Dashboard</button>
        <button className="btn-admin-nav btn-logout" onClick={handleLogout}>Çıkış Yap</button>
      </div>
    </div>
  );
}

export default AdminTopNav;
