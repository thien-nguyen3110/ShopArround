// uploadProducts.js  – run once to seed Firestore with 100 rows
// CommonJS because package.json has "type":"commonjs"

const fs            = require("fs");
const { parse }     = require("csv-parse/sync");
const admin         = require("firebase-admin");

// 1) ⸺ initialise admin SDK --------------------
// uploadProducts.js  (line near the top)
const serviceAccount = require("./serviceAccountKey.json");   // ✔ path correct?
console.log("Loaded key for:", serviceAccount.project_id);    // should print challenge-6c3ee
// ← your file
admin.initializeApp({
  credential   : admin.credential.cert(serviceAccount),
  projectId    : "challenge-6c3ee",                 // ← add this
  storageBucket: "challenge-6c3ee.appspot.com"      // ← optional, for Storage later
});


const db = admin.firestore();

// 2) ⸺ read & slice csv -------------------------
const csv  = fs.readFileSync("./amazon.csv", "utf8");
const rows = parse(csv, { columns: true });       // array of objects
const first100 = rows.slice(0, 100);

// 3) ⸺ push to collection -----------------------
(async () => {
  console.log("Uploading", first100.length, "products …");
  const batch = db.batch();

  first100.forEach((p) => {
    const doc = db.collection("products").doc(p.product_id);
    batch.set(doc, {
      name:  p.product_name,
      cat:   p.category,
      price: Number(p.discounted_price.replace(/\D/g,"")), // "₹8,999" → 8999
      img:   p.img_link,                                   // keep Amazon CDN link
      about: p.about_product?.split("  ").filter(Boolean)  // optional split
    });
  });

  await batch.commit();
  console.log("✅   Done!");
  process.exit(0);
})();
