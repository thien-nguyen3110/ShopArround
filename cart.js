/**************************************************
 * CART MIGRATION  ➜  replace old local images with CDN versions
 **************************************************/
const CDN_IMAGES = {
  "ipad-9thgen-64gb-gray":
    "https://m.media-amazon.com/images/I/61NGnpjoRDL.__AC_SY445_SX342_QL70_FMwebp_.jpg",
  "bengoo-g9000-blue":
    "https://m.media-amazon.com/images/I/61CGHv6kmWL._AC_SY450_.jpg",
};

(function migrateImages() {
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  let changed = false;

  cart.forEach(item => {
    if (CDN_IMAGES[item.id] && item.img !== CDN_IMAGES[item.id]) {
      item.img = CDN_IMAGES[item.id];
      changed  = true;
    }
  });

  if (changed) localStorage.setItem("cart", JSON.stringify(cart));
})();

/**************************************************
 * QUICK LOCALSTORAGE CART (seed only if empty)
 **************************************************/
if (
  !localStorage.getItem("cart") ||
  JSON.parse(localStorage.getItem("cart")).length === 0
) {
  localStorage.setItem(
    "cart",
    JSON.stringify([
      {
        id: "ipad-9thgen-64gb-gray",
        title:
          "Apple iPad (9th Generation): with A13 Bionic chip, 10.2-inch Retina Display, 64GB, Wi-Fi, 12MP front/8MP Back Camera, Touch ID, All-Day Battery Life – Space Gray",
        price: 249.0,
        img:  CDN_IMAGES["ipad-9thgen-64gb-gray"],
        qty: 1,
        meta: ["Style: Wi-Fi", "Size: 64 GB", "Color: Space Gray"],
        category: "Computer Tablets"
      },
      {
        id: "bengoo-g9000-blue",
        title:
          "BENGOO G9000 Stereo Gaming Headset for PS4 / PC / Xbox / PS5, Noise Cancelling Over-Ear Headphones with Mic, LED Light, Bass Surround",
        price: 25.99,
        img:  CDN_IMAGES["bengoo-g9000-blue"],
        qty: 1,
        meta: ["Style: Wired", "Color: Blue"],
        category: "PC Game Headsets"
      }
    ])
  );
}

/* ───── UTILITIES ───── */
const getCart  = () => JSON.parse(localStorage.getItem("cart") || "[]");
const saveCart = cart => localStorage.setItem("cart", JSON.stringify(cart));
const currency = n => n.toFixed(2);

/* ───── DOM REFS ───── */
const cartItemsEl = document.getElementById("cart-items");
const countEl     = document.getElementById("summary-count");
const subtotalEl  = document.getElementById("summary-subtotal");
const shippingEl  = document.getElementById("summary-shipping");
const totalEl     = document.getElementById("summary-total");

/* ───── RENDER PAGE ───── */
function render() {
  const cart = getCart();
  cartItemsEl.innerHTML = "";

  if (!cart.length) {
    cartItemsEl.innerHTML =
      '<p style="padding:20px;font-size:18px;">Your cart is empty.</p>';
    updateSummary(0, 0);
    updateCartBadge();
    return;
  }

  let subTotal = 0;

  cart.forEach((p, idx) => {
    subTotal += p.price * p.qty;

    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <div class="item-details">
        <p class="item-title">${p.title}</p>
        <div class="badges">
          <span class="best-seller">#1 Best Seller</span>
          <span class="subcat">in ${p.category}</span>
        </div>
        <p class="in-stock">In Stock</p>
        <p>FREE delivery <b>Mon, Jan 29</b> available at checkout</p>
        <p class="returns"><a href="#">FREE Returns</a></p>
        <div class="variants">${p.meta.map(m => `<p>${m}</p>`).join("")}</div>

        <label>Qty:
          <select class="qty-select" data-idx="${idx}">
            ${[...Array(10)].map(
              (_, n) =>
                `<option value="${n + 1}" ${n + 1 === p.qty ? "selected" : ""}>${n + 1}</option>`
            ).join("")}
          </select>
        </label>

        <button class="remove-btn" data-idx="${idx}">Delete</button>
      </div>
      <div class="item-price">$${currency(p.price)}</div>
    `;
    cartItemsEl.appendChild(row);
  });

  updateSummary(subTotal, 0);
  updateCartBadge();
}

function updateSummary(sub, ship) {
  countEl.textContent    = getCart().reduce((s, i) => s + i.qty, 0);
  subtotalEl.textContent = currency(sub);
  shippingEl.textContent = ship ? currency(ship) : "FREE";
  totalEl.textContent    = currency(sub + ship);
}

/* ───── EVENT LISTENERS ───── */
cartItemsEl.addEventListener("change", e => {
  if (e.target.matches(".qty-select")) {
    const cart = getCart();
    cart[e.target.dataset.idx].qty = +e.target.value;
    saveCart(cart);
    render();
  }
});

cartItemsEl.addEventListener("click", e => {
  if (e.target.matches(".remove-btn")) {
    const cart = getCart();
    cart.splice(e.target.dataset.idx, 1);
    saveCart(cart);
    render();
  }
});

/* first paint */
render();
