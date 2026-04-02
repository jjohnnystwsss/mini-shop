async function initCheckoutPage() {
  try {
    const store = window.StudioMercatoStore;

    if (!store) return;

    const { clearCart, createOrder, formatPrice, getCartSummary, initStore, syncCartCount } = store;
    const checkoutItems = document.querySelector("#checkout-items");
    const checkoutSubtotal = document.querySelector("#checkout-subtotal");
    const checkoutShipping = document.querySelector("#checkout-shipping");
    const checkoutTotal = document.querySelector("#checkout-total");
    const checkoutForm = document.querySelector("#checkout-form");

    if (
      !checkoutItems ||
      !checkoutSubtotal ||
      !checkoutShipping ||
      !checkoutTotal ||
      !checkoutForm
    ) {
      return;
    }

    await initStore();

    function renderCheckout() {
      const { items, subtotal, shipping, total } = getCartSummary();

      checkoutSubtotal.textContent = formatPrice(subtotal);
      checkoutShipping.textContent = formatPrice(shipping);
      checkoutTotal.textContent = formatPrice(total);

      if (!items.length) {
        checkoutItems.innerHTML = `
          <article class="empty-state compact">
            <h3>還沒有商品</h3>
            <p>請先回首頁或購物車頁加入商品後再結帳。</p>
            <a class="button button-secondary" href="./index.html?v=20260402mvp1">回首頁</a>
          </article>
        `;
        return;
      }

      checkoutItems.innerHTML = items
        .map(
          (item) => `
            <article class="checkout-item">
              <div>
                <strong>${item.name}</strong>
                <p>${item.quantity} x ${formatPrice(item.price)}</p>
              </div>
              <strong>${formatPrice(item.quantity * item.price)}</strong>
            </article>
          `
        )
        .join("");
    }

    checkoutForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const { items } = getCartSummary();
      if (!items.length) return;

      const submitButton = checkoutForm.querySelector('button[type="submit"]');
      const formData = new FormData(checkoutForm);
      submitButton.textContent = "送出中...";
      submitButton.disabled = true;

      try {
        await createOrder({
          name: formData.get("name"),
          email: formData.get("email"),
          address: formData.get("address"),
          phone: formData.get("phone"),
          payment: formData.get("payment"),
          notes: formData.get("notes") || "",
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        });

        submitButton.textContent = "訂單已送出";
        clearCart();
        syncCartCount();
        renderCheckout();
      } catch (error) {
        submitButton.textContent = error.message || "送出失敗";
        submitButton.disabled = false;
      }
    });

    syncCartCount();
    renderCheckout();
  } catch {}
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initCheckoutPage().catch(console.error);
  });
} else {
  initCheckoutPage().catch(console.error);
}
