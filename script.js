const products = [
  {
    id: 1,
    name: "Contour Lamp",
    tag: "New Arrival",
    price: 2680,
    description: "暖白光桌燈，適合夜讀、工作與安靜角落。",
    background:
      "linear-gradient(160deg, rgba(250,240,229,1) 0%, rgba(213,156,128,1) 100%)",
  },
  {
    id: 2,
    name: "Fold Mug",
    tag: "Best Seller",
    price: 980,
    description: "可堆疊陶杯，讓小空間收納更俐落。",
    background:
      "linear-gradient(160deg, rgba(234,232,228,1) 0%, rgba(147,126,111,1) 100%)",
  },
  {
    id: 3,
    name: "Canvas Tote",
    tag: "Limited",
    price: 1280,
    description: "厚磅帆布提袋，適合通勤與週末採買。",
    background:
      "linear-gradient(160deg, rgba(241,227,206,1) 0%, rgba(180,103,62,1) 100%)",
  },
  {
    id: 4,
    name: "Oak Stand",
    tag: "Studio Pick",
    price: 1580,
    description: "實木筆電架，讓桌面角度更舒適俐落。",
    background:
      "linear-gradient(160deg, rgba(239,228,215,1) 0%, rgba(127,86,51,1) 100%)",
  },
];

const productGrid = document.querySelector("#product-grid");
const cartCount = document.querySelector("#cart-count");
const cartItems = document.querySelector("#cart-items");
const cartTotal = document.querySelector("#cart-total");
const cartDrawer = document.querySelector("#cart-drawer");
const backdrop = document.querySelector("#backdrop");
const openCartButton = document.querySelector("#open-cart");
const closeCartButton = document.querySelector("#close-cart");

let cart = [];

function formatPrice(value) {
  return `NT$ ${value.toLocaleString("zh-TW")}`;
}

function renderProducts() {
  productGrid.innerHTML = products
    .map(
      (product) => `
        <article class="product-card">
          <div class="product-art" style="background:${product.background}">
            <div class="product-shape"></div>
          </div>
          <div class="product-body">
            <span class="product-tag">${product.tag}</span>
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <div class="product-meta">
              <span class="product-price">${formatPrice(product.price)}</span>
              <button class="button add-to-cart" type="button" data-id="${product.id}">
                加入購物車
              </button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function renderCart() {
  cartCount.textContent = String(cart.length);

  if (!cart.length) {
    cartItems.innerHTML =
      '<p class="cart-empty">目前還沒有商品，先加入幾個喜歡的選物吧。</p>';
    cartTotal.textContent = formatPrice(0);
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
        <article class="cart-item">
          <div>
            <strong>${item.name}</strong>
            <p>${formatPrice(item.price)}</p>
          </div>
          <button type="button" data-remove-id="${item.id}">移除</button>
        </article>
      `
    )
    .join("");

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  cartTotal.textContent = formatPrice(total);
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
}

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-id]");
  const removeButton = event.target.closest("[data-remove-id]");

  if (addButton) {
    const productId = Number(addButton.dataset.id);
    const product = products.find((item) => item.id === productId);

    if (!product) return;

    cart = [...cart, product];
    renderCart();
    openCart();
  }

  if (removeButton) {
    const productId = Number(removeButton.dataset.removeId);
    const index = cart.findIndex((item) => item.id === productId);

    if (index === -1) return;

    cart = cart.filter((_, itemIndex) => itemIndex !== index);
    renderCart();
  }
});

openCartButton.addEventListener("click", openCart);
closeCartButton.addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCart();
});

document.querySelector(".newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector("button");
  button.textContent = "已訂閱";
  button.disabled = true;
});

renderProducts();
renderCart();
