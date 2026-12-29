// Shared Devi Spices Catalog (All 10 Real SKUs)
const DS_CATALOG = [
  {
    id: "green-cardamom",
    name: "Kerala Green Cardamom Whole",
    category: "Spices",
    img: "elachi.jpg",
    desc: "Handpicked bold green cardamom pods sourced directly from Idukki estates. Rich in natural essential oils for tea, biryani, and payasam.",
    variants: [
      { sku: "DS-GC-50G", label: "50 g", mrp: 325, price: 250 },
      { sku: "DS-GC-100G", label: "100 g", mrp: 549, price: 460 }
    ]
  },
  {
    id: "black-cardamom",
    name: "Kerala Black Cardamom Whole",
    category: "Spices",
    img: "blackcardamom.png",
    desc: "Aromatic, smoky whole black cardamom ideal for slow-cooked curries, biryanis, and garam masala blends.",
    variants: [
      { sku: "DS-BC-100G", label: "100 g", mrp: 369, price: 290 }
    ]
  },
  {
    id: "black-pepper",
    name: "Kerala Whole Black Pepper",
    category: "Spices",
    img: "blackpepper.jpg",
    desc: "Unpolished, sun-dried whole black pepper corns with sharp natural heat and bold aroma.",
    variants: [
      { sku: "DS-BP-100G", label: "100 g", mrp: 225, price: 170 },
      { sku: "DS-BP-250G", label: "250 g", mrp: 429, price: 350 }
    ]
  },
  {
    id: "tea-powder",
    name: "Kerala Strong Tea Powder",
    category: "Tea & Coffee",
    img: "teapowder.png",
    desc: "Strong, brisk estate tea blend packed fresh to preserve rich colour and authentic Kerala tea-shop aroma.",
    variants: [
      { sku: "DS-TP-100G", label: "100 g", mrp: 175, price: 120 },
      { sku: "DS-TP-250G", label: "250 g", mrp: 289, price: 210 }
    ]
  },
  {
    id: "coffee-powder",
    name: "Kerala Filter Coffee Powder",
    category: "Tea & Coffee",
    img: "coffee.jpg",
    desc: "Traditional roasted filter coffee powder crafted for a thick, aromatic morning decoction.",
    variants: [
      { sku: "DS-CP-100G", label: "100 g", mrp: 199, price: 140 },
      { sku: "DS-CP-250G", label: "250 g", mrp: 379, price: 280 }
    ]
  },
  {
    id: "matta-soap",
    name: "Natural Matta Soap (Pack of 4)",
    category: "Personal Care",
    img: "soap.png",
    desc: "Handcrafted natural matta soap bars formulated for gentle everyday cleansing.",
    variants: [
      { sku: "DS-MS-P4", label: "Pack of 4", mrp: 240, price: 220 }
    ]
  }
];

function getCart() {
  return JSON.parse(localStorage.getItem("ds_cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("ds_cart", JSON.stringify(cart));
  updateCartBadge();
}

function addItemToCart(prodId, variantIndex = 0) {
  const prod = DS_CATALOG.find(p => p.id === prodId);
  if (!prod) return;
  const v = prod.variants[variantIndex] || prod.variants[0];
  const cart = getCart();
  const existing = cart.find(i => i.sku === v.sku);
  if (existing) existing.qty += 1;
  else cart.push({ sku: v.sku, id: prod.id, name: prod.name, label: v.label, price: v.price, img: prod.img, qty: 1 });
  saveCart(cart);
  alert(`Added ${prod.name} (${v.label}) to cart!`);
}

function updateCartBadge() {
  const badge = document.getElementById("cartCount");
  if (!badge) return;
  const count = getCart().reduce((s, i) => s + i.qty, 0);
  badge.innerText = count;
}

function renderCardHTML(p) {
  const v = p.variants[0];
  const off = Math.round(((v.mrp - v.price) / v.mrp) * 100);
  return `
    <div class="product-card">
      <a href="product.html?id=${p.id}" class="img-wrap">
        <span class="off-tag">${off}% OFF</span>
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
      </a>
      <div class="card-body">
        <div class="card-cat">${p.category}</div>
        <a href="product.html?id=${p.id}" class="card-title">${p.name}</a>
        <div class="price-row">
          <span class="price-now">₹${v.price}</span>
          <span class="price-mrp">₹${v.mrp}</span>
          <small style="color:#5c6860; margin-left:auto;">${v.label}</small>
        </div>
        <div style="display:flex; gap:8px; margin-top:8px;">
          <a href="product.html?id=${p.id}" class="btn-outline" style="flex:1; text-align:center;">View</a>
          <button onclick="addItemToCart('${p.id}', 0)" class="btn-solid" style="flex:1;">Add to Cart</button>
        </div>
      </div>
    </div>
  `;
}

// Shared Concierge Toggle
function toggleConcierge() {
  document.getElementById("conciergeBox")?.classList.toggle("open");
}

function sendConcierge() {
  const inp = document.getElementById("conciergeInput");
  const box = document.getElementById("conciergeMsgs");
  const q = inp.value.trim();
  if (!q) return;
  inp.value = "";
  box.innerHTML += `<div style="background:#c9a227;color:#0b1c12;padding:7px 10px;border-radius:10px;margin:6px 0 6px 28px;font-size:12.5px;font-weight:600;">${q}</div>`;
  const ql = q.toLowerCase();
  let ans = "For instant help with orders or wholesale pricing, WhatsApp us at <strong>+91 63821 04891</strong>.";
  if (ql.includes("cardamom") || ql.includes("elachi")) ans = "Green Cardamom: 50g ₹250 | 100g ₹460. Black Cardamom: 100g ₹290.";
  else if (ql.includes("pepper")) ans = "Kerala Whole Black Pepper: 100g ₹170 | 250g ₹350.";
  else if (ql.includes("tea") || ql.includes("coffee")) ans = "Tea Powder: 100g ₹120 | 250g ₹210. Filter Coffee: 100g ₹140 | 250g ₹280.";
  else if (ql.includes("soap")) ans = "Natural Matta Soap (Pack of 4): ₹220.";
  else if (ql.includes("cod") || ql.includes("ship")) ans = "COD & UPI available across India. Free shipping above ₹499!";
  setTimeout(() => {
    box.innerHTML += `<div style="background:rgba(255,255,255,0.09);color:#f2f6f3;padding:7px 10px;border-radius:10px;margin:6px 20px 6px 0;font-size:12.5px;">${ans}</div>`;
    box.scrollTop = box.scrollHeight;
  }, 250);
}

window.addEventListener("DOMContentLoaded", updateCartBadge);