const STORE_KEY = "studio-mercato-cart";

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

function getWindowNameStorage() {
  return createWindowNameStorage();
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
    getWindowNameStorage(),
  ].filter(Boolean);
}

function getDebugSnapshot() {
  const localStorageBackend = getSafeStorage("localStorage");
  const sessionStorageBackend = getSafeStorage("sessionStorage");
  const cookieBackend = createCookieStorage();
  const windowNameBackend = getWindowNameStorage();

  return {
    localStorage: localStorageBackend ? localStorageBackend.getItem(STORE_KEY) : null,
    sessionStorage: sessionStorageBackend ? sessionStorageBackend.getItem(STORE_KEY) : null,
    cookie: cookieBackend.getItem(STORE_KEY),
    windowName: windowNameBackend.getItem(STORE_KEY),
    resolvedCart: readCart(),
  };
}

const products = [
  {
    id: 1,
    name: "Contour Lamp",
    tag: "New Arrival",
    mediaLabel: "Soft Glow",
    material: "Brushed Alloy",
    category: "living",
    rating: 4.9,
    keywords: ["桌燈", "夜讀", "氛圍"],
    price: 2680,
    compareAtPrice: 3280,
    image: "./assets/contour-lamp.svg",
    description: "暖白光桌燈，適合夜讀、工作與安靜角落。",
    longDescription:
      "Contour Lamp 以低彩度金屬燈罩和柔和暖光打造出安靜的桌邊氛圍，適合夜讀、書寫和小空間工作台。",
    specs: ["霧面鋁材燈罩", "2700K 暖白光", "1.8m 編織電線"],
    background:
      "linear-gradient(160deg, rgba(250,240,229,1) 0%, rgba(213,156,128,1) 100%)",
  },
  {
    id: 2,
    name: "Fold Mug",
    tag: "Best Seller",
    mediaLabel: "Stackable Form",
    material: "Matte Ceramic",
    category: "living",
    rating: 4.8,
    keywords: ["陶杯", "收納", "餐桌"],
    price: 980,
    compareAtPrice: 1280,
    image: "./assets/fold-mug.svg",
    description: "可堆疊陶杯，讓小空間收納更俐落。",
    longDescription:
      "Fold Mug 以可堆疊輪廓設計減少餐櫃佔用，適合每天使用，也很適合拍攝生活感產品照。",
    specs: ["250ml 容量", "可堆疊收納", "霧面陶釉"],
    background:
      "linear-gradient(160deg, rgba(234,232,228,1) 0%, rgba(147,126,111,1) 100%)",
  },
  {
    id: 3,
    name: "Canvas Tote",
    tag: "Limited",
    mediaLabel: "Daily Carry",
    material: "Heavy Canvas",
    category: "carry",
    rating: 4.7,
    keywords: ["提袋", "通勤", "外出"],
    price: 1280,
    compareAtPrice: 1580,
    image: "./assets/canvas-tote.svg",
    description: "厚磅帆布提袋，適合通勤與週末採買。",
    longDescription:
      "Canvas Tote 採用挺版帆布與低彩度提把，既能日常通勤，也適合週末市集與書店散步。",
    specs: ["厚磅帆布", "內層口袋", "肩背與手提雙用"],
    background:
      "linear-gradient(160deg, rgba(241,227,206,1) 0%, rgba(180,103,62,1) 100%)",
  },
  {
    id: 4,
    name: "Oak Stand",
    tag: "Studio Pick",
    mediaLabel: "Desk Lift",
    material: "Natural Oak",
    category: "desk",
    rating: 4.9,
    keywords: ["木質", "筆電架", "桌面"],
    price: 1580,
    compareAtPrice: 1980,
    image: "./assets/oak-stand.svg",
    description: "實木筆電架，讓桌面角度更舒適俐落。",
    longDescription:
      "Oak Stand 使用天然木紋與斜角支撐，幫助筆電抬高視線，也讓桌面配置更有層次。",
    specs: ["天然橡木", "止滑底墊", "適用 13-16 吋筆電"],
    background:
      "linear-gradient(160deg, rgba(239,228,215,1) 0%, rgba(127,86,51,1) 100%)",
  },
  {
    id: 5,
    name: "Quiet Tray",
    tag: "Editor Choice",
    mediaLabel: "Soft Organizer",
    material: "Vegan Leather",
    category: "desk",
    rating: 4.6,
    keywords: ["托盤", "收納", "桌面"],
    price: 760,
    compareAtPrice: 980,
    image: "./assets/quiet-tray.svg",
    description: "皮革感收納托盤，整理耳機、鑰匙與小物。",
    longDescription:
      "Quiet Tray 是一只適合玄關與桌面的軟質托盤，讓零碎物件有固定位置，視覺更乾淨。",
    specs: ["皮革感表面", "可折式結構", "適合小物收納"],
    background:
      "linear-gradient(160deg, rgba(246,236,229,1) 0%, rgba(170,120,88,1) 100%)",
  },
  {
    id: 6,
    name: "Soft Throw",
    tag: "Restock",
    mediaLabel: "Warm Texture",
    material: "Blended Knit",
    category: "living",
    rating: 4.8,
    keywords: ["毛毯", "沙發", "居家"],
    price: 1880,
    compareAtPrice: 2280,
    image: "./assets/soft-throw.svg",
    description: "低彩度織毯，適合沙發、閱讀椅與臥室角落。",
    longDescription:
      "Soft Throw 以低彩度織紋和柔軟手感為空間增加溫度，適合鋪在沙發邊或閱讀椅上。",
    specs: ["混紡親膚材質", "雙面織紋", "可機洗"],
    background:
      "linear-gradient(160deg, rgba(235,229,225,1) 0%, rgba(125,104,98,1) 100%)",
  },
  {
    id: 7,
    name: "Stone Diffuser",
    tag: "Calm Air",
    mediaLabel: "Quiet Aroma",
    material: "Stone Texture",
    category: "living",
    rating: 4.7,
    keywords: ["香氛", "石材", "居家"],
    price: 1480,
    compareAtPrice: 1780,
    image: "./assets/stone-diffuser.svg",
    description: "石紋香氛擴香器，讓空間氣味更輕更安靜。",
    longDescription:
      "Stone Diffuser 用霧面石紋語言融入客廳與臥室，低調地為空間加入乾淨的香氣層次。",
    specs: ["超音波擴香", "低噪運作", "霧面石紋外殼"],
    background:
      "linear-gradient(160deg, rgba(232,229,224,1) 0%, rgba(136,133,126,1) 100%)",
  },
  {
    id: 8,
    name: "Frame Shelf",
    tag: "New Shelf",
    mediaLabel: "Layered Desk",
    material: "Powder Coated Steel",
    category: "desk",
    rating: 4.8,
    keywords: ["層架", "收納", "木質"],
    price: 2180,
    compareAtPrice: 2580,
    image: "./assets/frame-shelf.svg",
    description: "極簡桌上層架，替螢幕與文具整理出秩序。",
    longDescription:
      "Frame Shelf 讓桌面分出上下兩層視覺節奏，適合把日常工具、書籍與香氛放進固定位置。",
    specs: ["粉體烤漆支架", "天然木板", "桌上型配置"],
    background:
      "linear-gradient(160deg, rgba(238,233,226,1) 0%, rgba(162,143,126,1) 100%)",
  },
  {
    id: 9,
    name: "Travel Flask",
    tag: "Daily Carry",
    mediaLabel: "Carry Companion",
    material: "Vacuum Stainless",
    category: "carry",
    rating: 4.6,
    keywords: ["保溫瓶", "外出", "隨行"],
    price: 1120,
    compareAtPrice: 1380,
    image: "./assets/travel-flask.svg",
    description: "霧面隨行保溫瓶，適合通勤包與日常步行。",
    longDescription:
      "Travel Flask 以安靜的輪廓和低彩度塗裝呈現，放進包裡不會過於搶眼，卻很好搭。",
    specs: ["420ml 容量", "雙層真空", "止漏瓶蓋"],
    background:
      "linear-gradient(160deg, rgba(236,233,229,1) 0%, rgba(127,121,116,1) 100%)",
  },
];

function formatPrice(value) {
  return `NT$ ${value.toLocaleString("zh-TW")}`;
}

function getProductById(id) {
  return products.find((product) => product.id === Number(id)) || null;
}

function readCart() {
  let bestCart = [];

  for (const storage of getStorageBackends()) {
    const raw = storage.getItem(STORE_KEY);

    if (!raw) continue;

    try {
      const parsed = JSON.parse(raw);

      if (!Array.isArray(parsed)) continue;

      const normalized = parsed.filter((item) => getProductById(item.id) && item.quantity > 0);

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

function getCartDetailed() {
  return readCart()
    .map((item) => {
      const product = getProductById(item.id);

      if (!product) return null;

      return { ...product, quantity: item.quantity };
    })
    .filter(Boolean);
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
    .map((item) =>
      item.id === productId ? { ...item, quantity } : item
    )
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

window.StudioMercatoStore = {
  addToCart,
  clearCart,
  formatPrice,
  getDebugSnapshot,
  getCartDetailed,
  getCartSummary,
  getProductById,
  products,
  readCart,
  removeFromCart,
  syncCartCount,
  updateCartItemQuantity,
  writeCart,
};
