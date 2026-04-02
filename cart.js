async function initCartPage() {
  try {
    const store = window.StudioMercatoStore;

    if (!store) {
      return;
    }

    const {
      clearCart,
      formatPrice,
      getCartSummary,
      initStore,
      removeFromCart,
      syncCartCount,
      updateCartItemQuantity,
    } = store;

    const cartPageItems = document.querySelector("#cart-page-items");
    const subtotalElement = document.querySelector("#summary-subtotal");
    const shippingElement = document.querySelector("#summary-shipping");
    const totalElement = document.querySelector("#summary-total");
    const clearCartButton = document.querySelector("#clear-cart");

    if (!cartPageItems || !subtotalElement || !shippingElement || !totalElement || !clearCartButton) {
      return;
    }

    await initStore();

    function renderCartPage() {
      const { items, subtotal, shipping, total } = getCartSummary();

      subtotalElement.textContent = formatPrice(subtotal);
      shippingElement.textContent = formatPrice(shipping);
      totalElement.textContent = formatPrice(total);

      if (!items.length) {
        cartPageItems.innerHTML = `
          <article class="empty-state">
            <h2>你的購物車目前是空的</h2>
            <p>先回首頁挑幾件喜歡的選物，再回來看看。</p>
            <a class="button button-primary" href="./index.html?v=20260402mvp1">回首頁逛商品</a>
          </article>
        `;
        return;
      }

      cartPageItems.innerHTML = items
        .map(
          (item) => `
            <article class="cart-page-item">
              <div class="cart-page-art" style="background:${item.background}">
                <img class="product-visual product-visual-cart" src="${item.image}" alt="${item.name}" />
              </div>
              <div class="cart-page-copy">
                <span class="product-tag">${item.tag}</span>
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <a class="text-link" href="./product.html?id=${item.id}&v=20260402mvp1">查看商品詳情</a>
              </div>
              <div class="cart-page-actions">
                <div class="cart-item-controls">
                  <button class="quantity-button" type="button" data-action="decrease" data-id="${item.id}">−</button>
                  <span>數量 ${item.quantity}</span>
                  <button class="quantity-button" type="button" data-action="increase" data-id="${item.id}">+</button>
                </div>
                <strong>${formatPrice(item.quantity * item.price)}</strong>
                <button class="text-button" type="button" data-action="remove" data-id="${item.id}">移除</button>
              </div>
            </article>
          `
        )
        .join("");
    }

    document.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-action]");

      if (!actionButton) return;

      const productId = Number(actionButton.dataset.id);
      const action = actionButton.dataset.action;
      const { items } = getCartSummary();
      const currentItem = items.find((item) => item.id === productId);

      if (!currentItem) return;

      if (action === "increase") updateCartItemQuantity(productId, currentItem.quantity + 1);
      if (action === "decrease") updateCartItemQuantity(productId, currentItem.quantity - 1);
      if (action === "remove") removeFromCart(productId);

      syncCartCount();
      renderCartPage();
    });

    clearCartButton.addEventListener("click", () => {
      clearCart();
      syncCartCount();
      renderCartPage();
    });

    syncCartCount();
    renderCartPage();
  } catch {}
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initCartPage().catch(console.error);
  });
} else {
  initCartPage().catch(console.error);
}
