const productList = document.querySelector("#product-list");
const productsStatus = document.querySelector("#products-status");
const priceFormatter = new Intl.NumberFormat("ko-KR");

function createProductCard(product) {
  const card = document.createElement("article");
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

  info.append(id, name, price);
  card.append(artwork, info);
  return card;
}

async function showProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      throw new Error(`상품 목록을 불러오지 못했습니다. (${response.status})`);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      throw new Error("상품 목록 형식이 올바르지 않습니다.");
    }

    productList.replaceChildren(...products.map(createProductCard));
    productsStatus.textContent = "";
  } catch (error) {
    productsStatus.textContent = "상품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
    console.error("상품 목록을 표시하는 중 오류가 발생했습니다.", error);
  }
}

showProducts();
