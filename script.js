let selectedCategory = "all";
let searchTerm = "";
let selectedSort = "featured";

function getVisibleProducts(products) {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    const matchesSearch =
      !normalizedSearch ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.description.toLowerCase().includes(normalizedSearch) ||
      product.keywords.some((keyword) => keyword.includes(normalizedSearch));

    return matchesCategory && matchesSearch;
  });

  const sorted = [...filtered];

  if (selectedSort === "price-asc") sorted.sort((a, b) => a.price - b.price);
  if (selectedSort === "price-desc") sorted.sort((a, b) => b.price - a.price);
  if (selectedSort === "rating-desc") sorted.sort((a, b) => b.rating - a.rating);

  return sorted;
}

function renderProducts(products, formatPrice) {
  const productGrid = document.querySelector("#product-grid");
  const catalogStatus = document.querySelector("#catalog-status");
  const visibleProducts = getVisibleProducts(products);
  catalogStatus.textContent = `目前共有 ${visibleProducts.length} 件商品`;

  if (!visibleProducts.length) {
    productGrid.innerHTML =
          '<article class="product-card"><div class="product-body"><h3>找不到符合條件的商品</h3><p>試著換個關鍵字，或切換其他分類看看。</p></div></article>';
    return;
  }

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <a class="product-link" href="./product.html?id=${product.id}&v=20260402mvp1">
            <div class="product-art" style="background:${product.background}">
              <img class="product-visual" src="${product.image}" alt="${product.name}" />
              <div class="product-shape">
                <div class="product-media-copy">
                  <span class="product-media-chip">${product.mediaLabel}</span>
                  <strong>${product.name}</strong>
                  <small>${product.material}</small>
                </div>
              </div>
            </div>
          </a>
          <div class="product-body">
            <span class="product-tag">${product.tag}</span>
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <span class="product-rating">★ ${product.rating.toFixed(1)}</span>
            <div class="product-meta">
              <div class="product-price-block">
                <span class="product-price">${formatPrice(product.price)}</span>
                <small class="product-compare-price">${formatPrice(product.compareAtPrice)}</small>
              </div>
              <div class="product-meta-actions">
                <a class="text-link" href="./product.html?id=${product.id}&v=20260402mvp1">看詳情</a>
                <button class="button add-to-cart" type="button" data-add-id="${product.id}">
                  加入購物車
                </button>
              </div>
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function renderDrawerCart(getCartSummary, syncCartCount, formatPrice) {
  const cartItems = document.querySelector("#cart-items");
  const cartSubtotal = document.querySelector("#cart-subtotal");
  const cartShipping = document.querySelector("#cart-shipping");
  const cartTotal = document.querySelector("#cart-total");
  const { items, subtotal, shipping, total } = getCartSummary();

  syncCartCount();
  cartSubtotal.textContent = formatPrice(subtotal);
  cartShipping.textContent = formatPrice(shipping);
  cartTotal.textContent = formatPrice(total);

  if (!items.length) {
    cartItems.innerHTML =
      '<p class="cart-empty">目前還沒有商品，先加入幾個喜歡的選物吧。</p>';
    return;
  }

  cartItems.innerHTML = items
    .map(
      (item) => `
        <article class="cart-item">
          <div class="cart-item-main">
            <strong>${item.name}</strong>
            <p>${formatPrice(item.price)} / 件</p>
            <div class="cart-item-controls">
              <button class="quantity-button" type="button" data-decrease-id="${item.id}">
                −
              </button>
              <span>數量 ${item.quantity}</span>
              <button class="quantity-button" type="button" data-increase-id="${item.id}">
                +
              </button>
            </div>
          </div>
          <div class="cart-item-main">
            <strong class="cart-line-price">${formatPrice(item.price * item.quantity)}</strong>
            <button type="button" data-remove-id="${item.id}">移除</button>
          </div>
        </article>
      `
    )
    .join("");
}

function openCart(cartDrawer, backdrop) {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;
}

function closeCart(cartDrawer, backdrop) {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
}

async function initHomePage() {
  const store = window.StudioMercatoStore;

  if (!store) return;

  const {
    addToCart,
    formatPrice,
    getCartSummary,
    getProducts,
    initStore,
    syncCartCount,
    updateCartItemQuantity,
    removeFromCart,
  } = store;

  const cartDrawer = document.querySelector("#cart-drawer");
  const backdrop = document.querySelector("#backdrop");
  const openCartButton = document.querySelector("#open-cart");
  const closeCartButton = document.querySelector("#close-cart");
  const searchInput = document.querySelector("#search-input");
  const sortSelect = document.querySelector("#sort-select");
  const newsletterForm = document.querySelector(".newsletter-form");

  if (!cartDrawer || !backdrop || !openCartButton || !closeCartButton || !searchInput || !sortSelect) {
    return;
  }

  await initStore();
  const products = getProducts();

  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-id]");
    const removeButton = event.target.closest("[data-remove-id]");
    const increaseButton = event.target.closest("[data-increase-id]");
    const decreaseButton = event.target.closest("[data-decrease-id]");
    const categoryButton = event.target.closest("[data-category]");

    if (addButton) {
      addToCart(Number(addButton.dataset.addId), 1);
      renderDrawerCart(getCartSummary, syncCartCount, formatPrice);
      openCart(cartDrawer, backdrop);
    }

    if (removeButton) {
      removeFromCart(Number(removeButton.dataset.removeId));
      renderDrawerCart(getCartSummary, syncCartCount, formatPrice);
    }

    if (increaseButton) {
      const id = Number(increaseButton.dataset.increaseId);
      const item = getCartSummary().items.find((entry) => entry.id === id);
      if (item) updateCartItemQuantity(id, item.quantity + 1);
      renderDrawerCart(getCartSummary, syncCartCount, formatPrice);
    }

    if (decreaseButton) {
      const id = Number(decreaseButton.dataset.decreaseId);
      const item = getCartSummary().items.find((entry) => entry.id === id);
      if (item) updateCartItemQuantity(id, item.quantity - 1);
      renderDrawerCart(getCartSummary, syncCartCount, formatPrice);
    }

    if (categoryButton) {
      selectedCategory = categoryButton.dataset.category;
      document.querySelectorAll(".filter-chip").forEach((button) => {
        button.classList.toggle("is-active", button === categoryButton);
      });
      renderProducts(products, formatPrice);
    }
  });

  openCartButton.addEventListener("click", () => openCart(cartDrawer, backdrop));
  closeCartButton.addEventListener("click", () => closeCart(cartDrawer, backdrop));
  backdrop.addEventListener("click", () => closeCart(cartDrawer, backdrop));

  searchInput.addEventListener("input", (event) => {
    searchTerm = event.target.value;
    renderProducts(products, formatPrice);
  });

  sortSelect.addEventListener("change", (event) => {
    selectedSort = event.target.value;
    renderProducts(products, formatPrice);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCart(cartDrawer, backdrop);
  });

  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const button = event.currentTarget.querySelector("button");
      button.textContent = "已訂閱";
      button.disabled = true;
    });
  }

  renderProducts(products, formatPrice);
  renderDrawerCart(getCartSummary, syncCartCount, formatPrice);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initHomePage().catch(console.error);
  });
} else {
  initHomePage().catch(console.error);
}
