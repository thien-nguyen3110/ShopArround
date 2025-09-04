// data.js
// Paste your original raw array in RAW_PRODUCTS below.
// Keep the fields you already have; this file normalizes them for the app.

const RAW_PRODUCTS = [
  /* ---------------- PASTE YOUR FULL RAW ARRAY HERE ----------------
  Example item (structure can vary; we'll normalize below):
  {
    id: "B07JW9H4J1",
    title: "Wayona Nylon Braided USB to Lightning Fast Charging",
    price: 399.0,
    img: "https://m.media-amazon.com/images/I/71ojkmsYe8L._AC_SY355_.jpg",
    category: "Computers&Accessories|Accessories&Peripherals|Cables&Accessories|Cables|USBCables",
    about: []
  }
  ----------------------------------------------------------------- */
];

/* -------------------- helpers -------------------- */
export const slugify = (s = "") =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const toNumber = (v) => {
  if (typeof v === "number") return v;
  const n = Number(String(v ?? "").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

const asArray = (v) =>
  Array.isArray(v)
    ? v
    : typeof v === "string"
    ? v.split(/\s{2,}|\n/g).filter(Boolean)
    : [];

/* -------------------- normalized PRODUCTS -------------------- */
export const PRODUCTS = RAW_PRODUCTS.map((p, i) => {
  // accept both "category" (local) and "cat" (from Firestore/CSV)
  const rawCat = p.category ?? p.cat ?? "";
  const categories = String(rawCat).split("|").filter(Boolean);
  const categorySlug = slugify(categories[categories.length - 1] || "misc");

  const title = p.title ?? p.name ?? "";
  const id =
    p.id ??
    p.product_id ??
    `${slugify(title || "item")}-${i.toString().padStart(3, "0")}`;

  return {
    id,
    title,
    price: toNumber(p.price),
    img: p.img ?? p.img_link ?? "",
    about: asArray(p.about),
    category: rawCat,
    categories,
    categorySlug,
    slug: slugify(title)
  };
});

/* -------------------- text search helpers for filters -------------------- */
const textOf = (p) =>
  `${p.title} ${(p.about || []).join(" ")} ${(p.category || "").replace(/\|/g, " ")}`
    .toLowerCase();

const hasAny = (p, words) => {
  const t = textOf(p);
  return words.some((w) => t.includes(w));
};

const priceOf = (p) => toNumber(p.price);

/* -------------------- marketing / homepage collections -------------------- */
export const COLLECTION_FILTERS = {
  all: () => true,
  "free-international-returns": () => true,
  "lunar-new-year": () => true,

  "grooming-products": (p) =>
    hasAny(p, [
      "groom",
      "razor",
      "shave",
      "trimmer",
      "soap",
      "shampoo",
      "tooth",
      "beard",
      "conditioner",
      "clipper"
    ]),

  "pets-food": (p) =>
    hasAny(p, [
      "pet",
      "dog",
      "cat",
      "treat",
      "food",
      "leash",
      "collar",
      "kibble",
      "chew",
      "litter"
    ]),

  "fashion-mart": (p) =>
    hasAny(p, [
      "shirt",
      "dress",
      "fashion",
      "jacket",
      "jean",
      "pant",
      "skirt",
      "hoodie",
      "sweat",
      "sneaker",
      "clothes"
    ]),

  stationery: (p) =>
    hasAny(p, [
      "pen",
      "pencil",
      "notebook",
      "stationery",
      "paper",
      "marker",
      "eraser",
      "binder",
      "folder",
      "stapler"
    ]),

  "laptops-for-study": (p) =>
    hasAny(p, ["laptop", "notebook", "macbook", "chromebook", "thinkpad"]) ||
    (p.categories || []).some((c) => /laptop|notebook/i.test(c)),

  "office-chairs": (p) => hasAny(p, ["chair", "office chair", "desk chair", "ergonomic"]),

  "aiming-monitor": (p) =>
    hasAny(p, ["monitor", "display", "screen"]) ||
    (p.categories || []).some((c) => /monitor/i.test(c)),

  "toy-under-25": (p) =>
    priceOf(p) > 0 &&
    priceOf(p) <= 25 &&
    hasAny(p, ["toy", "lego", "puzzle", "game", "plush", "doll", "action figure"]),

  "deals-in-pcs": (p) =>
    hasAny(p, ["pc", "desktop", "computer", "gaming pc", "tower"]) ||
    (p.categories || []).some((c) => /computers|pc/i.test(c)),

  "latest-devices": (p) =>
    hasAny(p, [
      "iphone",
      "samsung",
      "galaxy",
      "pixel",
      "oneplus",
      "smartphone",
      "tablet",
      "ipad"
    ]) ||
    (p.categories || []).some((c) => /cell|mobile|smartphone|tablet/i.test(c))
};

/* -------------------- main helper used by category page -------------------- */
export function getProductsForSlug(catSlug) {
  const slug = slugify(catSlug || "all");

  // 1) If it's a marketing collection, use its predicate
  const predicate = COLLECTION_FILTERS[slug];
  if (predicate) return PRODUCTS.filter(predicate);

  // 2) Otherwise treat it as a path/category slug
  const match = (p) =>
    p.categorySlug === slug ||
    (p.categories || []).map((c) => slugify(c)).includes(slug) ||
    p.slug === slug;

  const result = PRODUCTS.filter(match);
  return result.length ? result : PRODUCTS.slice();
}
