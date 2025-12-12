// frontend/src/utils/guestCartManager.js

const STORAGE_KEY = "guestCart";

function readCart() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function writeCart(items) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items || []));
}

// Sepeti oku
export function getGuestCart() {
  return readCart();
}

// Sepeti direkt kaydet (gerekirse)
export function saveGuestCart(items) {
  writeCart(items);
}

// Tamamen temizle
export function clearGuestCart() {
  writeCart([]);
}

// Ürün ekle / miktar arttır
// Hem product.id/price/name hem de productId/unitPrice/productName şekillerini destekler
export function addToGuestCart(product, quantity = 1) {
  if (!product) return;

  const id =
    product.id ?? product.productId; // iki farklı property'yi de destekle
  if (!id) return;

  const name = product.name ?? product.productName ?? "Ürün";
  const safePrice = Number(product.price ?? product.unitPrice ?? 0);

  const items = readCart();
  const idx = items.findIndex((i) => i.productId === id);

  const qty = quantity || 1;

  if (idx === -1) {
    items.push({
      productId: id,
      productName: name,
      unitPrice: safePrice,
      quantity: qty,
    });
  } else {
    items[idx].quantity += qty;
  }

  writeCart(items);
}

// Miktar güncelle (0 veya altı ise sil)
export function updateGuestItemQuantity(productId, quantity) {
  const items = readCart();
  const idx = items.findIndex((i) => i.productId === productId);
  if (idx === -1) return;

  if (quantity <= 0) {
    items.splice(idx, 1);
  } else {
    items[idx].quantity = quantity;
  }

  writeCart(items);
}

// Tek ürün sil
export function removeGuestItem(productId) {
  const items = readCart().filter((i) => i.productId !== productId);
  writeCart(items);
}

