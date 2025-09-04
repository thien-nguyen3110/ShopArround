// product.js
import { PRODUCTS } from "./data.js";
import { updateCartBadge } from "./badge.js";

/* utils */
const $ = (s, r = document) => r.querySelector(s);
const toNum  = v => (typeof v === "number" ? v : Number(String(v || "").replace(/[^\d.]/g, "")) || 0);
const money  = n => `$${Number(n || 0).toFixed(2)}`;
const slugify = s => String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/* normalize static/Firestore product shapes */
function normalize(p, idOverride) {
  if (!p) return null;
  const id    = idOverride || p.id || p.product_id;
  const title = p.title || p.name || "";
  const img   = p.img || p.img_link || "";
  const price = toNum(p.price);
  const listPrice = toNum(p.listPrice || p.mrp);

  // about can be array or one long string with | / bullets / double spaces
  const aboutRaw = Array.isArray(p.about) ? p.about
                 : Array.isArray(p.details?.about) ? p.details.about
                 : typeof p.about === "string" ? p.about
                 : "";
  const about = Array.isArray(aboutRaw)
    ? aboutRaw
    : String(aboutRaw).split(/[\n|•]| {2,}/).map(s => s.trim()).filter(Boolean);

  const catPath = p.category || p.cat || "";
  const categories = String(catPath).split("|").filter(Boolean);
  const catLabel   = categories[categories.length - 1] || "All Products";
  const images = Array.isArray(p.images) && p.images.length ? p.images : [img].filter(Boolean);

  return { id, title, img, images, price, listPrice, about, catLabel };
}

/* load product by id: static first, optional Firestore fallback */
async function loadProductById(id) {
  const hit = PRODUCTS.find(x => String(x.id || x.product_id) === String(id));
  if (hit) return normalize(hit);

  try {
    if (window.firebase && firebase.apps?.length) {
      const doc = await firebase.firestore().collection("products").doc(id).get();
      if (doc.exists) return normalize(doc.data(), doc.id);
    }
  } catch (e) {
    console.error("Firestore product load failed:", e);
  }
  return null;
}

function renderNotFound() {
  const box = $(".product-display") || document.body;
  box.innerHTML = `<p style="padding:40px;font-size:18px">Product not found.</p>`;
}

/* render page */
function renderProduct(p) {
  // remember for refresh/fallbacks
  localStorage.setItem("lastProductId", p.id);

  // page title + heading
  document.title = p.title ? `${p.title} – Product` : document.title;
  $("#p-title") && ($("#p-title").textContent = p.title);

  // breadcrumb category name
  $("#category-name") && ($("#category-name").textContent = p.catLabel);

  // category badge (hotlink to category page)
  if ($("#category-badge")) {
    $("#category-badge").textContent = `#1 Best Seller in ${p.catLabel}`;
    const slug = slugify(p.catLabel);
    $("#category-badge").href = `category.html?category=${encodeURIComponent(slug)}`;
  }

  // prices
  $("#p-price") && ($("#p-price").textContent = money(p.price));
  $("#p-price-aside") && ($("#p-price-aside").textContent = money(p.price));
  if (p.listPrice && p.listPrice > p.price && $("#list-price-row")) {
    $("#list-price-row").style.display = "";
    $("#p-list-price").textContent = money(p.listPrice);
  }

  // gallery
  const main = $("#main-img");
  const strip = $("#thumb-strip");
  if (main) main.src = p.images[0] || p.img || "";
  if (strip) {
    strip.innerHTML = "";
    p.images.forEach((src, i) => {
      const t = document.createElement("img");
      t.src = src; t.width = 60; t.height = 60; t.loading = "lazy"; t.alt = p.title;
      t.onclick = () => { if (main) main.src = src; };
      if (i === 0) t.classList.add("active");
      strip.appendChild(t);
    });
  }

  // a couple of meta rows (simple)
  const meta = $("#meta-list");
  if (meta) {
    meta.innerHTML = `
      <div class="option"><img src="${p.img}" width="30" alt=""><p>Category</p></div>
      <div>${p.catLabel}</div>
    `;
  }

  // about bullets
  const aboutEl = $("#about-list");
  if (aboutEl) {
    aboutEl.innerHTML = p.about.length
      ? p.about.map(a => `<li>${a}</li>`).join("")
      : `<li>No additional details provided.</li>`;
  }

  // add to cart
  const addBtn = $("#add-btn");
  if (addBtn) {
    addBtn.onclick = () => {
      const qty = Number($("#qty")?.value || 1);
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const i = cart.findIndex(x => x.id === p.id);
      if (i > -1) cart[i].qty += qty;
      else cart.push({ id: p.id, qty, price: p.price, img: p.img, title: p.title });
      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartBadge();
    };
  }

  // buy now
  const buyNow = $("#buy-now-btn");
  if (buyNow) {
    buyNow.onclick = () => {
      const qty = Number($("#qty")?.value || 1);
      localStorage.setItem("cart", JSON.stringify([{ id: p.id, qty, price: p.price, img: p.img, title: p.title }]));
      updateCartBadge();
      location.href = "cart.html";
    };
  }

  updateCartBadge();
}

/* boot */
(async function init() {
  // 1) read ?id=; 2) fallback to last clicked id
  const qsId   = new URLSearchParams(location.search).get("id");
  const lastId = localStorage.getItem("lastProductId") || "";
  const id     = qsId || lastId;

  if (!id) return renderNotFound();

  const product = await loadProductById(id);
  if (!product) return renderNotFound();

  renderProduct(product);
})();
