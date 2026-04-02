async function initAdminProductsPage() {
  const {
    createAdminProduct,
    fetchAdminProducts,
    formatPrice,
    updateAdminProduct,
  } = window.StudioMercatoStore;

  const productList = document.querySelector("#product-list");
  const form = document.querySelector("#product-form");
  const resetButton = document.querySelector("#reset-product-form");

  if (!productList || !form || !resetButton) return;

  let products = [];

  function fillForm(product) {
    form.elements.product_id.value = product?.id || "";
    form.elements.name.value = product?.name || "";
    form.elements.tag.value = product?.tag || "";
    form.elements.category.value = product?.category || "";
    form.elements.material.value = product?.material || "";
    form.elements.mediaLabel.value = product?.mediaLabel || "";
    form.elements.rating.value = product?.rating || "4.8";
    form.elements.price.value = product?.price || "";
    form.elements.compareAtPrice.value = product?.compareAtPrice || "";
    form.elements.stock.value = product?.stock || "0";
    form.elements.image.value = product?.image || "./assets/index-card-fallback.svg";
    form.elements.background.value =
      product?.background ||
      "linear-gradient(160deg, rgba(236,233,229,1) 0%, rgba(127,121,116,1) 100%)";
    form.elements.description.value = product?.description || "";
    form.elements.longDescription.value = product?.longDescription || "";
    form.elements.specs.value = product?.specs?.join(", ") || "";
    form.elements.keywords.value = product?.keywords?.join(", ") || "";
  }

  function renderList() {
    productList.innerHTML = products
      .map(
        (product) => `
          <article class="admin-card">
            <div>
              <span class="product-tag">${product.tag}</span>
              <h3>${product.name}</h3>
              <p>${product.category} / 庫存 ${product.stock}</p>
            </div>
            <div class="admin-card-meta">
              <strong>${formatPrice(product.price)}</strong>
              <button class="button button-secondary" type="button" data-edit-id="${product.id}">
                編輯
              </button>
            </div>
          </article>
        `
      )
      .join("");
  }

  async function refreshProducts() {
    products = await fetchAdminProducts();
    renderList();
  }

  document.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-id]");
    if (!editButton) return;
    const product = products.find((item) => item.id === Number(editButton.dataset.editId));
    fillForm(product);
  });

  resetButton.addEventListener("click", () => fillForm(null));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
      name: form.elements.name.value,
      tag: form.elements.tag.value,
      category: form.elements.category.value,
      material: form.elements.material.value,
      mediaLabel: form.elements.mediaLabel.value,
      rating: Number(form.elements.rating.value),
      price: Number(form.elements.price.value),
      compareAtPrice: Number(form.elements.compareAtPrice.value),
      stock: Number(form.elements.stock.value),
      image: form.elements.image.value,
      background: form.elements.background.value,
      description: form.elements.description.value,
      longDescription: form.elements.longDescription.value,
      specs: form.elements.specs.value.split(",").map((item) => item.trim()).filter(Boolean),
      keywords: form.elements.keywords.value.split(",").map((item) => item.trim()).filter(Boolean),
    };

    const productId = form.elements.product_id.value;

    if (productId) {
      await updateAdminProduct(Number(productId), payload);
    } else {
      await createAdminProduct(payload);
    }

    fillForm(null);
    await refreshProducts();
  });

  fillForm(null);
  await refreshProducts();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initAdminProductsPage().catch(console.error);
  });
} else {
  initAdminProductsPage().catch(console.error);
}
