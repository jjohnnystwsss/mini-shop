async function initAdminOrdersPage() {
  const { fetchAdminOrders, formatPrice, updateAdminOrder } = window.StudioMercatoStore;
  const orderList = document.querySelector("#order-list");

  if (!orderList) return;

  async function refreshOrders() {
    const orders = await fetchAdminOrders();

    if (!orders.length) {
      orderList.innerHTML = `
        <article class="empty-state">
          <h2>目前還沒有訂單</h2>
          <p>先從前台送出一筆測試訂單，這裡就會出現。</p>
        </article>
      `;
      return;
    }

    orderList.innerHTML = orders
      .map(
        (order) => `
          <article class="admin-card admin-card-order">
            <div class="admin-card-order-main">
              <div>
                <span class="product-tag">#${order.id}</span>
                <h3>${order.customerName}</h3>
                <p>${order.email} / ${order.phone}</p>
                <p>${order.address}</p>
              </div>
              <div class="admin-order-items">
                ${order.items
                  .map(
                    (item) => `
                      <div class="admin-order-item">
                        <span>${item.productName}</span>
                        <strong>${item.quantity} x ${formatPrice(item.unitPrice)}</strong>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            </div>
            <div class="admin-card-meta">
              <strong>${formatPrice(order.total)}</strong>
              <select data-order-id="${order.id}">
                <option value="new" ${order.status === "new" ? "selected" : ""}>new</option>
                <option value="paid" ${order.status === "paid" ? "selected" : ""}>paid</option>
                <option value="shipping" ${order.status === "shipping" ? "selected" : ""}>shipping</option>
                <option value="done" ${order.status === "done" ? "selected" : ""}>done</option>
              </select>
            </div>
          </article>
        `
      )
      .join("");
  }

  document.addEventListener("change", async (event) => {
    const select = event.target.closest("[data-order-id]");
    if (!select) return;
    await updateAdminOrder(Number(select.dataset.orderId), { status: select.value });
    await refreshOrders();
  });

  await refreshOrders();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initAdminOrdersPage().catch(console.error);
  });
} else {
  initAdminOrdersPage().catch(console.error);
}
