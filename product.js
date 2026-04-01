const { addToCart, formatPrice, getProductById, products, syncCartCount } =
  window.StudioMercatoStore;

const productDetail = document.querySelector("#product-detail");
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");
const product = getProductById(productId) || products[0];

function renderProduct() {
  productDetail.innerHTML = `
    <div class="product-detail-art" style="background:${product.background}">
      <div class="product-detail-shape"></div>
    </div>
    <div class="product-detail-copy">
      <p class="eyebrow">${product.category}</p>
      <h1>${product.name}</h1>
      <span class="product-rating">★ ${product.rating.toFixed(1)}</span>
      <p class="product-detail-text">${product.longDescription}</p>
      <strong class="product-detail-price">${formatPrice(product.price)}</strong>
      <div class="hero-actions">
        <button class="button button-primary" id="detail-add" type="button">加入購物車</button>
        <a class="button button-secondary" href="./cart.html">直接前往購物車</a>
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
}

renderProduct();
syncCartCount();
