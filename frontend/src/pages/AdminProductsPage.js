// frontend/src/pages/AdminProductsPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import "./AdminProductsPage.css"; // yoksa şimdilik silebilirsin
import AdminTopNav from "../components/AdminTopNav";

function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    categoryId: "",
  });

  // Resim için
  const [imageBase64, setImageBase64] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const navigate = useNavigate();

  const isLoggedIn = !!localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [prodRes, catRes] = await Promise.all([
          api.get("/Products"),
          api.get("/Categories"),
        ]);

        setProducts(prodRes.data || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error(err);
        setError("Ürünler yüklenirken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      description: "",
      price: "",
      stock: "",
      categoryId: "",
    });
    setImageBase64(null);
    setImagePreview(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageBase64(null);
      setImagePreview(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result;
      setImageBase64(base64);
      setImagePreview(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      // kategori eşleştir
      categoryId: categories.find((c) => c.name === product.categoryName)?.id || "",
    });
    setImagePreview(product.imageUrl || null);
    setImageBase64(null); // yeni resim seçersek gönderilecek
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bu ürünü silmek istediğinize emin misiniz?")) return;

    try {
      setSaving(true);
      setError("");
      await api.delete(`/Products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setInfo("Ürün silindi.");
    } catch (err) {
      console.error(err);
      setError("Ürün silinirken hata oluştu.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.price || !form.stock || !form.categoryId) {
      setError("Lütfen zorunlu alanları doldurun.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setInfo("");

      const payload = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        stock: parseInt(form.stock, 10),
        categoryId: parseInt(form.categoryId, 10),
        imageBase64: imageBase64, // null ise backend eski resmi bırakabilir
      };

      if (editingId) {
        await api.put(`/Products/${editingId}`, payload);
        const res = await api.get("/Products");
        setProducts(res.data || []);
        setInfo("Ürün güncellendi.");
      } else {
        const res = await api.post("/Products", payload);
        setProducts((prev) => [...prev, res.data]);
        setInfo("Ürün eklendi.");
      }

      resetForm();
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data ||
        "Ürün kaydedilirken hata oluştu.";
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (!isLoggedIn) {
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <p>Bu sayfaya erişmek için giriş yapmalısınız.</p>
        <button onClick={() => navigate("/admin/login")}>Admin Giriş</button>
      </div>
    );
  }

  return (
    <div className="admin-products-container">
      <AdminTopNav />

      {error && <div className="error-message">{error}</div>}
      {info && <div className="info-message">{info}</div>}

      <div className="admin-layout">
        {/* Sol: Form */}
        <div className="admin-form-card">
          <h3>{editingId ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}</h3>

          <form onSubmit={handleSubmit} className="admin-product-form">
            <label>
              Ürün Adı *
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
              />
            </label>

            <label>
              Açıklama
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
              />
            </label>

            <div className="form-row">
              <label>
                Fiyat *
                <input
                  type="number"
                  step="0.01"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                />
              </label>

              <label>
                Stok *
                <input
                  type="number"
                  name="stock"
                  value={form.stock}
                  onChange={handleChange}
                />
              </label>
            </div>

            <label>
              Kategori *
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
              >
                <option value="">Seçiniz</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Ürün Resmi
              <input type="file" accept="image/*" onChange={handleImageChange} />
            </label>

            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Önizleme" />
              </div>
            )}

            <div className="form-buttons">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Kaydediliyor..."
                  : editingId
                  ? "Güncelle"
                  : "Ekle"}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm}>
                  İptal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Sağ: Ürün Listesi */}
        <div className="admin-list-card">
          <h3>Mevcut Ürünler</h3>

          {loading ? (
            <p>Yükleniyor...</p>
          ) : products.length === 0 ? (
            <p>Henüz ürün yok.</p>
          ) : (
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th>Resim</th>
                  <th>Ad</th>
                  <th>Kategori</th>
                  <th>Fiyat</th>
                  <th>Stok</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          style={{ width: 60, height: 60, objectFit: "cover" }}
                        />
                      ) : (
                        <span style={{ fontSize: 12, color: "#888" }}>
                          (resim yok)
                        </span>
                      )}
                    </td>
                    <td>{p.name}</td>
                    <td>{p.categoryName}</td>
                    <td>{p.price}₺</td>
                    <td>{p.stock}</td>
                    <td>
                      <button onClick={() => handleEdit(p)}>Düzenle</button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        style={{ marginLeft: 6 }}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminProductsPage;
