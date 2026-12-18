import { filterProducts } from "./search.js";
import { addItem, removeItem, setQuantity, summarize } from "./cart.js";
import { loadCart, saveCart } from "./storage.js";

const productList = document.querySelector("#product-list");
const productsStatus = document.querySelector("#message");
const productCount = document.querySelector("#count");
const catalogView = document.querySelector("#catalog-view");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const searchResults = document.querySelector("#search-results");
const shopMenu = document.querySelector("#shop-menu");
const shopLinks = document.querySelectorAll(".shop-submenu [data-product-id]");
const cartList = document.querySelector("#cart");
const cartSummary = document.querySelector("#summary");
const priceFormatter = new Intl.NumberFormat("ko-KR");
const state = { cart: [] };

function createProductCard(product, onAdd) {
  const card = document.createElement("li");
  card.className = "product-card";

  const artwork = document.createElement("div");
  artwork.className = "product-art";

  const image = document.createElement("img");
  image.src = product.image;
  image.alt = `${product.name} 상품 사진`;
  artwork.append(image);

  const info = document.createElement("div");
  info.className = "product-info";

  const id = document.createElement("p");
  id.className = "product-id";
  id.textContent = product.id;

  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `${priceFormatter.format(product.price)}원`;

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "product-button";
  addButton.textContent = `${product.name} 담기`;
  addButton.addEventListener("click", onAdd);

  info.append(id, name, price, addButton);
  card.append(artwork, info);
  return card;
}

async function showProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      productsStatus.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      productsStatus.textContent = "상품 데이터 형식이 올바르지 않습니다.";
      return;
    }

    const originalProducts = products.filter(
      (product) => product && Number.isInteger(product.price) && product.price >= 0
    );
    const { cart, warning } = loadCart(localStorage, originalProducts);
    state.cart = cart;

    function renderCart() {
      const summary = summarize(state.cart, originalProducts);
      cartSummary.textContent =
        `소계 ${priceFormatter.format(summary.subtotal)}원 · ` +
        `배송비 ${priceFormatter.format(summary.shipping)}원 · ` +
        `합계 ${priceFormatter.format(summary.payable)}원`;

      if (state.cart.length === 0) {
        cartList.replaceChildren();
        return;
      }

      const cartRows = state.cart.map((item, index) => {
        const product = originalProducts.find(
          (originalProduct) => originalProduct.id === item.productId
        );
        if (!product) {
          throw new Error(`장바구니 상품을 찾을 수 없습니다: ${item.productId}`);
        }

        const row = document.createElement("li");
        const details = document.createElement("p");
        details.textContent = `${product.name} - ${priceFormatter.format(product.price)}원`;

        const quantityLabel = document.createElement("label");
        const quantityInput = document.createElement("input");
        quantityInput.id = `cart-quantity-${index}`;
        quantityInput.type = "number";
        quantityInput.min = "1";
        quantityInput.max = "99";
        quantityInput.step = "1";
        quantityInput.value = String(item.quantity);
        quantityLabel.htmlFor = quantityInput.id;
        quantityLabel.textContent = `${product.name} 수량`;
        quantityInput.addEventListener("change", () => {
          update(() =>
            setQuantity(state.cart, item.productId, Number(quantityInput.value))
          );
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = `${product.name} 삭제`;
        deleteButton.addEventListener("click", () => {
          update(() => removeItem(state.cart, item.productId));
        });

        row.append(details, quantityLabel, quantityInput, deleteButton);
        return row;
      });

      cartList.replaceChildren(...cartRows);
    }

    function update(change) {
      try {
        state.cart = change();
      } catch (error) {
        if (!(error instanceof RangeError)) {
          throw error;
        }

        productsStatus.textContent =
          `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`;
        return;
      }

      saveCart(localStorage, state.cart);
      productsStatus.textContent = "";
      renderCart();
    }

    function renderProducts(productsToRender) {
      productCount.textContent = `상품 ${productsToRender.length}개`;
      productList.replaceChildren(
        ...productsToRender.map((product) =>
          createProductCard(product, () =>
            update(() => addItem(state.cart, product.id, 1))
          )
        )
      );
    }

    shopLinks.forEach((link) => {
      link.addEventListener("click", () => {
        const product = originalProducts.find(
          (originalProduct) => originalProduct.id === link.dataset.productId
        );
        if (!product) {
          catalogView.hidden = false;
          productsStatus.textContent =
            `선택한 상품을 찾을 수 없습니다. (${link.dataset.productId})`;
          renderProducts([]);
          return;
        }

        searchInput.value = "";
        searchResults.replaceChildren();
        searchResults.hidden = true;
        catalogView.hidden = false;
        productsStatus.textContent = "";
        renderProducts([product]);
        shopMenu.open = false;
      });
    });

    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim();
      if (!query) {
        searchResults.replaceChildren();
        searchResults.hidden = true;
        return;
      }

      const filteredProducts = filterProducts(originalProducts, searchInput.value);
      const results = filteredProducts.map((product) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent =
          `${product.name} · ${priceFormatter.format(product.price)}원`;
        button.addEventListener("click", () => {
          searchInput.value = product.name;
          searchResults.replaceChildren();
          searchResults.hidden = true;
          catalogView.hidden = false;
          productsStatus.textContent = "";
          renderProducts([product]);
        });
        item.append(button);
        return item;
      });

      if (results.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "search-no-results";
        emptyMessage.textContent = "검색 결과가 없습니다.";
        results.push(emptyMessage);
      }

      searchResults.replaceChildren(...results);
      searchResults.hidden = false;
    });

    resetButton.addEventListener("click", () => {
      searchInput.value = "";
      searchResults.replaceChildren();
      searchResults.hidden = true;
    });

    renderCart();

    if (originalProducts.length === 0) {
      catalogView.hidden = false;
      productsStatus.textContent = warning || "등록된 상품이 없습니다.";
      return;
    }

    productsStatus.textContent = warning || "";
  } catch (error) {
    productsStatus.textContent = "상품 데이터를 불러오지 못했습니다.";
    console.error("상품 데이터를 표시하는 중 오류가 발생했습니다.", error);
  }
}

showProducts();
