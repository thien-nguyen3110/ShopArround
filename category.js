// category.js
import { PRODUCTS as STATIC_PRODUCTS, COLLECTION_FILTERS, slugify } from "./data.js";
import { updateCartBadge } from "./badge.js";

const $ = (s) => document.querySelector(s);

// 4 columns × 4 rows per page → 16 items so rows are always full
const COLS = 4;
const ROWS = 4;
const PAGE_SIZE = COLS * ROWS;

const params  = new URLSearchParams(location.search);
const catSlug = (params.get("category") || "all").toLowerCase();
const nice    = catSlug.replace(/-/g, " ").replace(/\b\w/g, m => m.toUpperCase());

// header + breadcrumb
$("#category-title-heading").textContent = nice;
$("#category-breadcrumb").innerHTML = `Home &gt; ${nice}`;

const grid  = $("#category-products");
const pager = document.createElement("div");
pager.className = "pager";

/* ------------ helpers ------------ */
function normalize(p, id) {
  // Firestore rows: { name, img, price, cat, about }
  // Static rows:    { title, img, price, category, about }
  const title = p.title || p.name || "";
  const price = typeof p.price === "number"
    ? p.price
    : Number(String(p.price || "").replace(/[^\d.]/g, "")) || 0;

  const rawCat = p.category || p.cat || "";
  const categories = String(rawCat).split("|").filter(Boolean);
  const categorySlug = slugify(categories[categories.length - 1] || "misc");

  return { id: id || p.id, title, img: p.img, price, about: p.about || [], categories, categorySlug };
}

function filterBySlug(list, slug) {
  const key  = slugify(slug || "all");
  const pred = COLLECTION_FILTERS[key];

  let out;
  if (pred) {
    out = list.filter(pred);
  } else {
    out = list.filter(
      (p) => p.categorySlug === key || (p.categories || []).map(slugify).includes(key)
    );
  }

  // never render an empty page — show all
  return out.length ? out : list.slice();
}

async function loadProducts() {
  // Use static first (fastest + no network)
  if (Array.isArray(STATIC_PRODUCTS) && STATIC_PRODUCTS.length) {
    return STATIC_PRODUCTS.map((p) => normalize(p, p.id));
  }

  // Try Firestore if the compat SDK is loaded and initialized
  try {
    if (!window.firebase || !firebase.apps?.length) return [];
    const db   = firebase.firestore();
    const snap = await db.collection("products").limit(200).get();
    return snap.docs.map((d) => normalize(d.data(), d.id));
  } catch (err) {
    console.error("Firestore load failed:", err);
    return [];
  }
}

function makeCard(p) {
  const el = document.createElement("div");
  el.className = "product-card";
  el.innerHTML = `
    <div class="product-img-cointaner"><img src="${p.img}" alt="${p.title}"></div>
    <h4 class="product-title">${p.title}</h4>
    <p class="product-price">$${Number(p.price || 0).toFixed(2)}</p>
    <button class="add-to-cart">Add to Cart</button>
  `;

  const goDetail = () => (location.href = `product.html?id=${encodeURIComponent(p.id)}`);
  el.querySelector(".product-img-cointaner").onclick = goDetail;
  el.querySelector(".product-title").onclick = goDetail;

  el.querySelector(".add-to-cart").onclick = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const ix   = cart.findIndex((i) => i.id === p.id);
    if (ix > -1) cart[ix].qty += 1;
    else cart.push({ id: p.id, qty: 1, price: p.price, img: p.img, title: p.title });
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartBadge();
  };

  return el;
}

function renderPaged(list) {
  let page = 1;
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));

  function draw() {
    grid.innerHTML = "";
    const start = (page - 1) * PAGE_SIZE;
    list.slice(start, start + PAGE_SIZE).forEach((p) => grid.appendChild(makeCard(p)));

    pager.innerHTML = "";
    const mk = (txt, dis, fn) => {
      const b = document.createElement("button");
      b.textContent = txt; b.disabled = dis; b.onclick = fn; return b;
    };
    pager.appendChild(mk("Prev", page === 1, () => { page--; draw(); }));
    pager.appendChild(document.createTextNode(` Page ${page} of ${totalPages} `));
    pager.appendChild(mk("Next", page === totalPages, () => { page++; draw(); }));
    if (!pager.isConnected) grid.after(pager);
  }

  draw();
}

/* ------------ boot ------------ */
(async function init() {
  const all  = await loadProducts();
  const show = filterBySlug(all, catSlug);
  renderPaged(show);
  updateCartBadge();
})();
