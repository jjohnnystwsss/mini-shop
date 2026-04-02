async function initProductPage() {
  const { addToCart, formatPrice, getProductById, getProducts, initStore, syncCartCount } =
    window.StudioMercatoStore;
  const productDetail = document.querySelector("#product-detail");
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");

  await initStore();
  const products = getProducts();
  const product = getProductById(productId) || products[0];

  if (!productDetail || !product) return;

  productDetail.innerHTML = `
    <div class="product-detail-art" style="background:${product.background}">
      <img class="product-visual product-visual-detail" src="${product.image}" alt="${product.name}" />
      <div class="product-detail-shape">
        <div class="product-media-copy product-media-copy-large">
          <span class="product-media-chip">${product.mediaLabel}</span>
          <strong>${product.name}</strong>
          <small>${product.material}</small>
        </div>
      </div>
    </div>
    <div class="product-detail-copy">
      <p class="eyebrow">${product.category}</p>
      <h1>${product.name}</h1>
      <span class="product-rating">★ ${product.rating.toFixed(1)}</span>
      <p class="product-detail-text">${product.longDescription}</p>
      <div class="product-detail-pricing">
        <strong class="product-detail-price">${formatPrice(product.price)}</strong>
        <small class="product-compare-price">${formatPrice(product.compareAtPrice)}</small>
      </div>
      <div class="detail-meta-grid">
        <article>
          <span>材質</span>
          <strong>${product.material}</strong>
        </article>
        <article>
          <span>標籤</span>
          <strong>${product.tag}</strong>
        </article>
        <article>
          <span>配送</span>
          <strong>48hr 出貨</strong>
        </article>
      </div>
      <div class="hero-actions">
        <button class="button button-primary" id="detail-add" type="button">加入購物車</button>
        <a class="button button-secondary" href="./cart.html?v=20260402mvp1">直接前往購物車</a>
      </div>
      <ul class="spec-list">
        ${product.specs.map((spec) => `<li>${spec}</li>`).join("")}
      </ul>
    </div>
  `;

  document.querySelector("#detail-add").addEventListener("click", () => {
    addToCart(product.id, 1);
    syncCartCount();
  });

  syncCartCount();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initProductPage().catch(console.error);
  });
} else {
  initProductPage().catch(console.error);
}
