const STORE_KEY = "studio-mercato-cart";
const API_BASE = "/api";

let productsCache = [];

function createWindowNameStorage() {
  return {
    getItem(key) {
      try {
        const payload = JSON.parse(window.name || "{}");
        return Object.prototype.hasOwnProperty.call(payload, key) ? payload[key] : null;
      } catch {
        return null;
      }
    },
    setItem(key, value) {
      let payload = {};

      try {
        payload = JSON.parse(window.name || "{}");
      } catch {
        payload = {};
      }

      payload[key] = value;
      window.name = JSON.stringify(payload);
    },
    removeItem(key) {
      let payload = {};

      try {
        payload = JSON.parse(window.name || "{}");
      } catch {
        payload = {};
      }

      delete payload[key];
      window.name = JSON.stringify(payload);
    },
  };
}

function createCookieStorage() {
  return {
    getItem(key) {
      const encodedKey = `${encodeURIComponent(key)}=`;
      const segments = document.cookie.split("; ");
      const match = segments.find((segment) => segment.startsWith(encodedKey));
      return match ? decodeURIComponent(match.slice(encodedKey.length)) : null;
    },
    setItem(key, value) {
      document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}; path=/; max-age=2592000; SameSite=Lax`;
    },
    removeItem(key) {
      document.cookie = `${encodeURIComponent(key)}=; path=/; max-age=0; SameSite=Lax`;
    },
  };
}

function getSafeStorage(type) {
  try {
    const storage = window[type];
    const probeKey = "__studio_mercato_probe__";
    storage.setItem(probeKey, "1");
    storage.removeItem(probeKey);
    return storage;
  } catch {
    return null;
  }
}

function getStorageBackends() {
  return [
    getSafeStorage("localStorage"),
    getSafeStorage("sessionStorage"),
    createCookieStorage(),
    createWindowNameStorage(),
  ].filter(Boolean);
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Request failed: ${response.status}`);
  }

  return response.json();
}

async function initStore() {
  productsCache = await fetchJson(`${API_BASE}/products`);
  return productsCache;
}

function getProducts() {
  return productsCache;
}

function formatPrice(value) {
  return `NT$ ${value.toLocaleString("zh-TW")}`;
}

function getProductById(id) {
  return productsCache.find((product) => product.id === Number(id)) || null;
}

function readCart() {
  let bestCart = [];

  for (const storage of getStorageBackends()) {
    const raw = storage.getItem(STORE_KEY);
    if (!raw) continue;

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) continue;
      const normalized = parsed.filter((item) => Number(item.quantity) > 0);

      if (normalized.length > bestCart.length) {
        bestCart = normalized;
      }
    } catch {
      continue;
    }
  }

  return bestCart;
}

function writeCart(cart) {
  const serialized = JSON.stringify(cart);

  getStorageBackends().forEach((storage) => {
    storage.setItem(STORE_KEY, serialized);
  });
}

function addToCart(productId, quantity = 1) {
  const cart = readCart();
  const existing = cart.find((item) => item.id === productId);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ id: productId, quantity });
  }

  writeCart(cart);
}

function updateCartItemQuantity(productId, quantity) {
  const cart = readCart()
    .map((item) => (item.id === productId ? { ...item, quantity } : item))
    .filter((item) => item.quantity > 0);

  writeCart(cart);
}

function removeFromCart(productId) {
  writeCart(readCart().filter((item) => item.id !== productId));
}

function clearCart() {
  getStorageBackends().forEach((storage) => {
    storage.removeItem(STORE_KEY);
  });
}

function getCartDetailed() {
  return readCart()
    .map((item) => {
      const product = getProductById(item.id);
      return product ? { ...product, quantity: item.quantity } : null;
    })
    .filter(Boolean);
}

function getCartSummary() {
  const items = getCartDetailed();
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const shipping = subtotal >= 3000 || subtotal === 0 ? 0 : 120;
  const total = subtotal + shipping;

  return { items, quantity, subtotal, shipping, total };
}

function syncCartCount() {
  const countElement = document.querySelector("#cart-count");
  if (!countElement) return;
  countElement.textContent = String(getCartSummary().quantity);
}

async function createOrder(payload) {
  return fetchJson(`${API_BASE}/orders`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function fetchAdminProducts() {
  return fetchJson(`${API_BASE}/admin/products`);
}

async function fetchAdminOrders() {
  return fetchJson(`${API_BASE}/admin/orders`);
}

async function updateAdminOrder(orderId, payload) {
  return fetchJson(`${API_BASE}/admin/orders/${orderId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

async function createAdminProduct(payload) {
  return fetchJson(`${API_BASE}/admin/products`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function updateAdminProduct(productId, payload) {
  return fetchJson(`${API_BASE}/admin/products/${productId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

window.StudioMercatoStore = {
  addToCart,
  API_BASE,
  clearCart,
  createAdminProduct,
  createOrder,
  fetchAdminOrders,
  fetchAdminProducts,
  formatPrice,
  getCartDetailed,
  getCartSummary,
  getProductById,
  getProducts,
  initStore,
  readCart,
  removeFromCart,
  syncCartCount,
  updateAdminOrder,
  updateAdminProduct,
  updateCartItemQuantity,
  writeCart,
};
