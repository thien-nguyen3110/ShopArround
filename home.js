// home.js
import { PRODUCTS, COLLECTION_FILTERS, getProductsForSlug, slugify } from "./data.js";
import { updateCartBadge } from "./badge.js";

/* ---------- 1) Fix all “Shop More” links ---------- */
const HEADING_TO_SLUG = {
  "free international returns": "free-international-returns",
  "lunar new year": "lunar-new-year",
  "toy under $25": "toy-under-25",
  "deals in pcs": "deals-in-pcs",
  "grooming products": "grooming-products",
  "latest devices": "latest-devices",
  "pets food": "pets-food",
  "fashion mart": "fashion-mart",
  "stationery": "stationery",
  "latops for study": "laptops-for-study", // typo in HTML handled
  "laptops for study": "laptops-for-study",
  "office chairs": "office-chairs",
  "aiming monitor": "aiming-monitor",
};

function ensureShopMoreLinks() {
  const links = [...document.querySelectorAll('a, .shop-more')].filter(a =>
    /shop more/i.test(a.textContent || "")
  );

  links.forEach((a) => {
    // 1) explicit data-category wins
    const dataKey = a.dataset.category;
    if (dataKey) {
      a.href = `category.html?category=${slugify(dataKey)}`;
      return;
    }

    // 2) if href already correct, leave it
    try {
      const url = new URL(a.href, location.href);
      const cat = url.searchParams.get("category");
      if (cat) {
        a.href = `category.html?category=${slugify(cat)}`;
        return;
      }
    } catch (_) { /* noop */ }

    // 3) build from the nearest h3 heading (box title)
    const h3 = a.closest(".box-col")?.querySelector("h3");
    const guess = (h3?.textContent || "").trim().toLowerCase();
    const slug = HEADING_TO_SLUG[guess] || slugify(guess || "all");
    a.href = `category.html?category=${slug}`;
  });
}

/* ---------- 2) Optional: render 10-item previews on home ---------- */
/* Usage in HTML:
   <div class="products-slider" data-collection="pets-food">
     <h2>Pets Food</h2>
     <div class="products"></div>
   </div>
*/
function renderCollectionPreviews() {
  const wraps = document.querySelectorAll("[data-collection]");
  wraps.forEach((wrap) => {
    const key = (wrap.getAttribute("data-collection") || "").trim();
    const predicate = COLLECTION_FILTERS[key];
    if (!predicate) return;

    const row = wrap.querySelector(".products");
    if (!row) return;

    const items = PRODUCTS.filter(predicate).slice(0, 10);
    row.innerHTML = "";
    items.forEach((p) => row.appendChild(makeCard(p)));
    enableHorizontalWheel(row);
  });
}

/* ---------- 3) Card factory (keeps your CSS class names) ---------- */
function makeCard(p) {
  const card = document.createElement("div");
  card.className = "product-card";
  card.innerHTML = `
    <div class="product-img-cointaner">
      <img src="${p.img}" alt="${p.title}">
    </div>
    <h4 class="product-title">${p.title}</h4>
    <p class="product-price">$${Number(p.price || 0).toFixed(2)}</p>
    <button class="add-to-cart">Add to Cart</button>
  `;

  const goDetail = () => (location.href = `product.html?id=${encodeURIComponent(p.id)}`);
  card.querySelector(".product-img-cointaner").onclick = goDetail;
  card.querySelector(".product-title").onclick = goDetail;

  card.querySelector(".add-to-cart").onclick = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const ix = cart.findIndex((i) => i.id === p.id);
    if (ix > -1) cart[ix].qty += 1;
    else cart.push({ id: p.id, qty: 1, price: p.price, img: p.img, title: p.title });
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartBadge();
  };

  return card;
}

/* ---------- 4) Horizontal wheel-scrolling for rows ---------- */
function enableHorizontalWheel(el) {
  if (!el) return;
  el.addEventListener("wheel", (e) => {
    // Only hijack when row is scrollable horizontally
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    }
  }, { passive: false });
}

// If you want to enable for all existing .products rows (even static ones):
function attachWheelToAllRows() {
  document.querySelectorAll(".products").forEach(enableHorizontalWheel);
}

/* ---------- 5) Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  ensureShopMoreLinks();      // fix broken "/" links and normalize slugs
  renderCollectionPreviews(); // optional dynamic rows (only if data-collection is used)
  attachWheelToAllRows();     // makes sliders wheel-scroll horizontally
  updateCartBadge();          // show current cart count
});
