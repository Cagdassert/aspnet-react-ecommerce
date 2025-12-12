import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import './Footer.css';

export default function Footer() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/Categories');
        setCategories(res.data || []);
      } catch (err) {
        console.error('Footer categories error:', err);
      }
    };
    fetchCategories();
  }, []);

  const handleCategoryClick = (e, categoryId) => {
    e.preventDefault();
    window.scrollTo(0, 0);
    navigate(`/products?category=${categoryId}`);
  };

  return (
    <footer className="footer">
      {/* Features Section */}
      <div className="footer-features">
        <div className="feature-item">
          <div className="feature-icon">🚚</div>
          <h4>Hızlı Teslimat</h4>
          <p>Türkiye çapında hızlı kargo</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">🔒</div>
          <h4>Güvenli Alışveriş</h4>
          <p>SSL Sertifikalı 3D Güvenlikli Ödeme Yöntemi</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">🤝</div>
          <h4>×100 El Emeği</h4>
          <p>Mandıra lezzetlerinin güvenle elin</p>
        </div>
        <div className="feature-item">
          <div className="feature-icon">📞</div>
          <h4>Sipariş Hattı</h4>
          <p>0546 814 0162</p>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="footer-content">
        {/* Kategoriler */}
        <div className="footer-column">
          <h5>Popüler Kategoriler</h5>
          <ul>
            {categories.map((cat) => (
              <li key={cat.id}>
                <a 
                  href={`/products?category=${cat.id}`}
                  onClick={(e) => handleCategoryClick(e, cat.id)}
                >
                  {cat.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Bilgiler */}
        <div className="footer-column">
          <h5>Bilgiler</h5>
          <ul>
            <li><a href="#about">Hakkımızda</a></li>
            <li><a href="#blog">Blog</a></li>
            <li><a href="#contact">İletişim</a></li>
            <li><a href="#faq">Sıkça Sorulan Sorular</a></li>
          </ul>
        </div>

        {/* Şirket */}
        <div className="footer-column">
          <h5>Şirket</h5>
          <ul>
            <li><a href="#privacy">Gizlilik Politikası</a></li>
            <li><a href="#terms">Kullanım Koşulları</a></li>
            <li><a href="#refund">İade & Değişim</a></li>
            <li><a href="#shipping">Kargo & Teslimat</a></li>
          </ul>
        </div>

        {/* İletişim */}
        <div className="footer-column">
          <h5>Takipte Kalın</h5>
          <p>Kampanyalar ve kuponlar için takipte kalın.</p>
          <div className="social-links">
            <a href="#facebook" aria-label="Facebook">f</a>
            <a href="#twitter" aria-label="Twitter">𝕏</a>
            <a href="#instagram" aria-label="Instagram">📷</a>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="footer-bottom">
        <p>&copy; 2025 Saf Yayla | Tüm Hakları Saklıdır.</p>
        <p>Bu site karşılanmıştır tarafından Saf Yayla.</p>
      </div>
    </footer>
  );
}
