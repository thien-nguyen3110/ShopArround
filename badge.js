/* badge.js — shared orange-digit updater */
export function updateCartBadge () {
  const badge = document.getElementById("cart-count");
  if (!badge) return;

  const cart  = JSON.parse(localStorage.getItem("cart") || "[]");
  const total = cart.reduce((s, i) => s + i.qty, 0);

  badge.textContent   = total ? total : "";
  badge.dataset.count = total;          // optional CSS hook
}
updateCartBadge();
window.updateCartBadge = updateCartBadge;   // allow inline scripts
