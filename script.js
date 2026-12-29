const WHATSAPP_NUMBER = "916382104891";
const ORDER_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbwhoY6AskhAa9YIxaf1GZ4pl07Sf8t7clire9jsY-WIBVuyKtXI-TLyOIYzB-kQxmwC/exec";

const bgVideo = document.getElementById('bg-video');
if (bgVideo) bgVideo.playbackRate = 0.75;

// 1. Live Falling Spices + Golden Cursor Sparkle Trail
const canvas = document.getElementById('spice-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const spiceTypes = ['cardamom', 'pepper', 'gold'];
const fallingSpices = Array.from({ length: 28 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  size: Math.random() * 4 + 3,
  speedY: Math.random() * 1.1 + 0.4,
  sway: Math.random() * 0.6 - 0.3,
  angle: Math.random() * Math.PI * 2,
  spin: (Math.random() - 0.5) * 0.03,
  type: spiceTypes[Math.floor(Math.random() * spiceTypes.length)],
  alpha: Math.random() * 0.5 + 0.2
}));

let cursorSparkles = [];
window.addEventListener('mousemove', e => {
  for (let i = 0; i < 2; i++) {
    cursorSparkles.push({
      x: e.clientX + (Math.random() - 0.5) * 12,
      y: e.clientY + (Math.random() - 0.5) * 12,
      r: Math.random() * 2.5 + 1,
      dx: (Math.random() - 0.5) * 1.2,
      dy: -Math.random() * 1.2 - 0.3,
      life: 1
    });
  }
});

function animateCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  fallingSpices.forEach(s => {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    ctx.globalAlpha = s.alpha;

    if (s.type === 'cardamom') {
      ctx.fillStyle = '#6b8e23';
      ctx.beginPath();
      ctx.ellipse(0, 0, s.size * 1.5, s.size * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.type === 'pepper') {
      ctx.fillStyle = '#2b211c';
      ctx.beginPath();
      ctx.arc(0, 0, s.size * 0.85, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(0, 0, s.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    s.y += s.speedY;
    s.x += Math.sin(s.y * 0.01) * 0.4 + s.sway;
    s.angle += s.spin;

    if (s.y > canvas.height + 20) {
      s.y = -20;
      s.x = Math.random() * canvas.width;
    }
  });

  cursorSparkles.forEach((sp, idx) => {
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(243, 212, 116, ${sp.life * 0.75})`;
    ctx.fill();
    sp.x += sp.dx;
    sp.y += sp.dy;
    sp.life -= 0.03;
    if (sp.life <= 0) cursorSparkles.splice(idx, 1);
  });

  requestAnimationFrame(animateCanvas);
}
animateCanvas();

// 2. Scroll Reveal & Count-Up Stats
let statsCounted = false;
function revealOnScroll() {
  document.querySelectorAll('.reveal').forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight - 70) {
      el.classList.add('active');
    }
  });

  const statsBox = document.querySelector('.stats-mini');
  if (statsBox && !statsCounted && statsBox.getBoundingClientRect().top < window.innerHeight - 50) {
    statsCounted = true;
    document.querySelectorAll('.counter').forEach(counter => {
      const target = +counter.dataset.target;
      const suffix = counter.dataset.suffix || '';
      let current = 0;
      const step = Math.ceil(target / 40);
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        counter.innerText = current + suffix;
      }, 30);
    });
  }
}
window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

// 3. 3D Tilt Cards
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -6;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 6;
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0)';
  });
});

// 4. Filter Tabs & Search Spices
function filterProducts(category, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('spice-search').value = '';

  document.querySelectorAll('.product-card').forEach(card => {
    card.classList.remove('fade-in');
    if (category === 'all' || card.dataset.category === category) {
      card.classList.remove('hide');
      void card.offsetWidth;
      card.classList.add('fade-in');
    } else {
      card.classList.add('hide');
    }
  });
}

function searchSpices() {
  const query = document.getElementById('spice-search').value.toLowerCase();
  document.querySelectorAll('.product-card').forEach(card => {
    const name = card.dataset.name.toLowerCase();
    const desc = card.querySelector('.desc').innerText.toLowerCase();
    card.classList.toggle('hide', !name.includes(query) && !desc.includes(query));
  });
}

// 5. Exact Sheet Price Selector
function selectExactPrice(btn, exactPrice, label) {
  const card = btn.closest('.product-card');
  card.querySelectorAll('.w-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  card.dataset.currentPrice = exactPrice;
  card.querySelector('.price').innerHTML = `₹${exactPrice} <small>/ ${label}</small>`;
}

// 6. Fly-to-Basket + Add to Cart
function addProductFromCard(btn) {
  const card = btn.closest('.product-card');
  const title = card.dataset.name;
  const activeWeight = card.querySelector('.w-btn.active').innerText;
  const price = parseInt(card.dataset.currentPrice || card.dataset.basePrice, 10);

  const img = card.querySelector('.product-img');
  const cartBtn = document.getElementById('nav-cart-btn');
  if (img && cartBtn) {
    const imgRect = img.getBoundingClientRect();
    const cartRect = cartBtn.getBoundingClientRect();

    const flyer = document.createElement('img');
    flyer.src = img.src;
    flyer.className = 'fly-item';
    flyer.style.left = `${imgRect.left + imgRect.width / 2 - 26}px`;
    flyer.style.top = `${imgRect.top + imgRect.height / 2 - 26}px`;
    document.body.appendChild(flyer);

    requestAnimationFrame(() => {
      flyer.style.left = `${cartRect.left + cartRect.width / 2 - 15}px`;
      flyer.style.top = `${cartRect.top + cartRect.height / 2 - 15}px`;
      flyer.style.transform = 'scale(0.25)';
      flyer.style.opacity = '0.3';
    });

    setTimeout(() => {
      flyer.remove();
      cartBtn.classList.add('bump');
      setTimeout(() => cartBtn.classList.remove('bump'), 300);
    }, 750);
  }

  addToCart(`${title} (${activeWeight})`, price);
}

// 7. Retail Cart
let cart = [];
let discountPercent = 0;
let lastGeneratedReceiptText = "";
let lastOrderData = null;

function toggleCart() {
  document.getElementById('cart-drawer').classList.toggle('open');
}

function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  updateCartUI();
  setTimeout(() => {
    document.getElementById('cart-drawer').classList.add('open');
  }, 550);
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  updateCartUI();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartUI();
}

function getCartTotals() {
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = Math.round(subtotal * (discountPercent / 100));
  const afterDiscount = subtotal - discount;
  const shipping = afterDiscount === 0 ? 0 : (afterDiscount >= 499 ? 0 : 50);
  const total = afterDiscount + shipping;
  return { subtotal, discount, shipping, total };
}

function updateCartUI() {
  const itemsDiv = document.getElementById('cart-items');
  const countSpan = document.getElementById('cart-count');
  const { subtotal, shipping, total } = getCartTotals();

  countSpan.innerText = cart.reduce((sum, i) => sum + i.qty, 0);
  document.getElementById('cart-subtotal').innerText = `₹${subtotal}`;
  document.getElementById('cart-shipping').innerText = shipping === 0 && subtotal > 0 ? 'FREE' : `₹${shipping}`;
  document.getElementById('cart-total').innerText = `₹${total}`;

  const pct = Math.min(100, Math.round((subtotal / 499) * 100));
  document.getElementById('shipping-progress').style.width = `${pct}%`;
  const shipMsg = document.getElementById('shipping-msg');
  if (subtotal >= 499) {
    shipMsg.innerHTML = `🎉 Yay! You unlocked <strong>FREE Doorstep Delivery</strong>`;
  } else {
    shipMsg.innerHTML = `Add <strong>₹${499 - subtotal}</strong> more for <strong>FREE Delivery</strong>`;
  }

  if (cart.length === 0) {
    itemsDiv.innerHTML = '<p class="empty-msg">Your basket is empty.</p>';
    return;
  }

  itemsDiv.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <div class="cart-item-info">
        <strong>${item.name}</strong>
        <small>₹${item.price} each • Subtotal: ₹${item.price * item.qty}</small>
      </div>
      <div class="cart-controls">
        <button class="qty-btn" onclick="changeQty(${idx}, -1)">−</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
        <button class="del-btn" onclick="removeFromCart(${idx})">🗑️</button>
      </div>
    </div>
  `).join('');
}

// 8. COD Checkout Modal, PDF Data & Full WhatsApp Receipt
function openCheckoutModal() {
  if (cart.length === 0) return alert('First add some spices to your basket!');
  discountPercent = 0;
  document.getElementById('coupon-code').value = '';
  document.getElementById('coupon-status').innerText = '';
  document.getElementById('checkout-form').style.display = 'flex';
  document.getElementById('order-receipt-screen').style.display = 'none';
  document.getElementById('checkout-title').innerText = 'Cash on Delivery Checkout';
  refreshCheckoutTotal();
  document.getElementById('cart-drawer').classList.remove('open');
  document.getElementById('checkout-modal').style.display = 'flex';
}

function closeCheckoutModal() {
  document.getElementById('checkout-modal').style.display = 'none';
}

function applyCoupon() {
  const code = document.getElementById('coupon-code').value.trim().toUpperCase();
  const statusEl = document.getElementById('coupon-status');
  if (code === 'DEVI10') {
    discountPercent = 10;
    statusEl.innerText = '✅ Coupon DEVI10 applied! 10% OFF on spices.';
    statusEl.style.color = '#8ce99a';
  } else {
    discountPercent = 0;
    statusEl.innerText = '❌ Invalid code. Try DEVI10';
    statusEl.style.color = '#ff6b6b';
  }
  refreshCheckoutTotal();
}

function refreshCheckoutTotal() {
  const { total } = getCartTotals();
  document.getElementById('final-cod-amount').innerText = `₹${total}`;
}

async function placeCODOrder(e) {
  e.preventDefault();
  const btn = document.getElementById('place-order-btn');
  btn.innerText = 'Generating Order Receipt...';
  btn.disabled = true;

  const orderId = 'DS-' + Math.floor(100000 + Math.random() * 900000);
  const name = document.getElementById('c-name').value.trim();
  const phone = document.getElementById('c-phone').value.trim();
  const email = document.getElementById('c-email').value.trim();
  const address = document.getElementById('c-address').value.trim();
  const city = document.getElementById('c-city').value.trim();
  const pincode = document.getElementById('c-pincode').value.trim();
  const { subtotal, discount, shipping, total } = getCartTotals();

  const itemsText = cart.map(i => `${i.name} x ${i.qty} = ₹${i.price * i.qty}`).join('\n');
  const fullAddress = `${address}, ${city} - ${pincode}`;

  if (ORDER_WEBHOOK_URL) {
    try {
      await fetch(ORDER_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({
          orderId, name, phone, email, address: fullAddress,
          items: itemsText, subtotal, discount, shipping, total,
          paymentMode: 'Cash on Delivery (COD)'
        })
      });
    } catch (err) {
      console.log('Webhook error:', err);
    }
  }

  document.getElementById('checkout-title').innerText = 'Order Receipt';
  document.getElementById('checkout-form').style.display = 'none';
  document.getElementById('order-receipt-screen').style.display = 'block';
  document.getElementById('rec-order-id').innerText = `#${orderId}`;

  document.getElementById('receipt-details').innerHTML = `
    <strong>Customer:</strong> ${name} (${phone})<br>
    <strong>Email:</strong> ${email}<br>
    <strong>Delivery Address:</strong> ${fullAddress}<br>
    <strong>Payment Mode:</strong> Cash on Delivery (COD)<br>
    <hr style="border-color:rgba(255,255,255,0.1); margin:0.6rem 0;">
    <strong>Items Ordered:</strong><br>
    ${cart.map(i => `• ${i.name} × ${i.qty} — ₹${i.price * i.qty}`).join('<br>')}<br>
    <hr style="border-color:rgba(255,255,255,0.1); margin:0.6rem 0;">
    ${discount > 0 ? `Discount (DEVI10): −₹${discount}<br>` : ''}
    Delivery Fee: ${shipping === 0 ? 'FREE' : '₹' + shipping}<br>
    <strong style="color:#d4af37; font-size:1rem;">Total Payable on Delivery: ₹${total}</strong>
  `;

  const rawReceipt =
    `*ദേവി SPICES — ORDER RECEIPT (${orderId})*\n\n` +
    `*Customer:* ${name}\n` +
    `*Phone:* ${phone}\n` +
    `*Email:* ${email}\n` +
    `*Address:* ${fullAddress}\n` +
    `*Payment:* Cash on Delivery (COD)\n\n` +
    `*Items:*\n` +
    cart.map(i => `• ${i.name} x ${i.qty} = ₹${i.price * i.qty}`).join('\n') +
    `\n\n*Total Payable (COD): ₹${total}*\n\nPlease confirm dispatch!`;

  lastGeneratedReceiptText = encodeURIComponent(rawReceipt);
  document.getElementById('wa-receipt-link').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${lastGeneratedReceiptText}`;

  lastOrderData = {
    orderId, name, phone, email, address: fullAddress,
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    itemsList: [...cart], subtotal, discount, shipping, total
  };

  cart = [];
  updateCartUI();
  btn.innerText = 'Confirm COD Order & Get Receipt ✅';
  btn.disabled = false;
}

function copyReceiptText() {
  const plainText = decodeURIComponent(lastGeneratedReceiptText).replace(/\*/g, '');
  navigator.clipboard.writeText(plainText);
  alert('Order receipt copied to clipboard!');
}

// 9. Bulk Enquiry
function sendBulkEnquiry(e) {
  e.preventDefault();
  const name = document.getElementById('b-name').value;
  const phone = document.getElementById('b-phone').value;
  const city = document.getElementById('b-city').value;
  const spice = document.getElementById('b-spice').value;
  const qty = document.getElementById('b-qty').value;
  const notes = document.getElementById('b-notes').value || "None";

  const rawBulk = `*BULK / WHOLESALE ENQUIRY — ദേവി SPICES*\n\n` +
    `• *Name/Business:* ${name}\n` +
    `• *Contact:* ${phone}\n` +
    `• *City:* ${city}\n` +
    `• *Product:* ${spice}\n` +
    `• *Required Qty:* ${qty}\n` +
    `• *Notes:* ${notes}`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(rawBulk)}`, '_blank');
}

// 10. Policies
const policies = {
  shipping: {
    title: "Shipping & Delivery Policy",
    body: "All COD & retail orders are dispatched within 24–48 hours in moisture-proof aroma-lock pouches. Free delivery on orders above ₹499 (₹50 flat shipping below ₹499). Delivery takes 2–4 business days within Tamil Nadu & Kerala, and 4–7 business days across the rest of India."
  },
  refund: {
    title: "Return & Refund Policy",
    body: "Since spices are consumable food products, we accept returns or replacements only if the package arrives damaged, tampered, or incorrect. Share an unboxing video within 24 hours of delivery on our Customer Care WhatsApp (+91 63821 04891) for an instant replacement."
  },
  privacy: {
    title: "Privacy Policy",
    body: "ദേവി SPICES respects your privacy. Your name, phone number, email, and delivery address are used strictly for order processing, courier dispatch, and customer support."
  },
  terms: {
    title: "Terms & Conditions",
    body: "Cash on Delivery orders are confirmed via WhatsApp/SMS prior to dispatch. Bulk wholesale quotes remain valid for 7 days from the date of issue."
  }
};

function openPolicy(key) {
  document.getElementById('modal-title').innerText = policies[key].title;
  document.getElementById('modal-body').innerText = policies[key].body;
  document.getElementById('policy-modal').style.display = 'flex';
}

function closePolicy(e) {
  if (e.target.id === 'policy-modal') {
    document.getElementById('policy-modal').style.display = 'none';
  }
}

// 11. Instant PDF Invoice Generator
function downloadPDFInvoice() {
  if (!lastOrderData) return alert('No recent order found!');
  const d = lastOrderData;
  const invoiceWin = window.open('', '_blank', 'width=800,height=900');

  const rowsHtml = d.itemsList.map((item, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>${item.name}</td>
      <td>${item.qty}</td>
      <td>₹${item.price}</td>
      <td>₹${item.price * item.qty}</td>
    </tr>
  `).join('');

  invoiceWin.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice_${d.orderId}_DeviSpices</title>
      <style>
        body { font-family: Arial, sans-serif; color: #111; padding: 30px; max-width: 750px; margin: auto; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0b1913; padding-bottom: 15px; margin-bottom: 20px; }
        .brand h1 { margin: 0; color: #0b1913; font-size: 26px; }
        .brand p { margin: 3px 0; font-size: 12px; color: #555; }
        .meta { text-align: right; font-size: 13px; }
        .bill-to { background: #f8f7f3; padding: 14px; border-radius: 8px; margin-bottom: 20px; font-size: 13px; line-height: 1.6; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
        th { background: #0b1913; color: #d4af37; padding: 10px; text-align: left; }
        td { padding: 10px; border-bottom: 1px solid #ddd; }
        .totals { text-align: right; font-size: 14px; line-height: 1.8; }
        .grand { font-size: 18px; font-weight: bold; color: #0b1913; border-top: 2px solid #0b1913; padding-top: 8px; }
        .footer { margin-top: 35px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 12px; }
        @media print { .no-print { display: none; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">
          <h1>ദേവി SPICES</h1>
          <p>Pure Spices • Pure Goodness</p>
          <p>No. 22/15, Narayanapuram, Nandhivaram, Guduvanchery – 603202</p>
          <p>Kattankulathur Block, Kancheepuram, Tamil Nadu – 603202</p>
          <p>WhatsApp: +91 63821 04891 | Email: devispices616@gmail.com</p>
        </div>
        <div class="meta">
          <h2 style="margin:0 0 6px; color:#5c1d24;">RETAIL / COD INVOICE</h2>
          <div><strong>Invoice / Order ID:</strong> #${d.orderId}</div>
          <div><strong>Date:</strong> ${d.date}</div>
          <div><strong>Payment Mode:</strong> Cash on Delivery (COD)</div>
        </div>
      </div>

      <div class="bill-to">
        <strong>Billed & Shipped To:</strong><br>
        ${d.name} (${d.phone})<br>
        Email: ${d.email}<br>
        Address: ${d.address}
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Product Description & Pack Size</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      <div class="totals">
        <div>Items Subtotal: ₹${d.subtotal}</div>
        ${d.discount > 0 ? `<div>Discount (DEVI10): −₹${d.discount}</div>` : ''}
        <div>Courier / Shipping: ${d.shipping === 0 ? 'FREE (₹0)' : '₹' + d.shipping}</div>
        <div class="grand">Total Payable on Delivery: ₹${d.total}</div>
      </div>

      <div style="text-align:center; margin-top:25px;" class="no-print">
        <button onclick="window.print()" style="background:#0b1913; color:#d4af37; border:none; padding:12px 24px; border-radius:6px; font-weight:bold; cursor:pointer;">
          🖨️ Save as PDF / Print Invoice
        </button>
      </div>

      <div class="footer">
        Thank you for shopping with ദേവി SPICES! Authentic Kerala Harvest • Handpicked & Hygienically Packed.
      </div>
      <script>window.onload = () => window.print();<\/script>
    </body>
    </html>
  `);
  invoiceWin.document.close();
}

// 12. Live Order Tracking Modal & Lookup
function openTrackModal() {
  document.getElementById('track-modal').style.display = 'flex';
}

async function trackOrderLive(e) {
  e.preventDefault();
  const q = document.getElementById('track-query').value.trim();
  const resDiv = document.getElementById('track-results');
  resDiv.innerHTML = '<p style="color:#f3d474;">⏳ Checking live order status...</p>';

  try {
    const resp = await fetch(`${ORDER_WEBHOOK_URL}?q=${encodeURIComponent(q)}`);
    const data = await resp.json();

    if (!data.orders || data.orders.length === 0) {
      resDiv.innerHTML = '<p style="color:#ff6b6b;">❌ No order found with that ID or Mobile Number. Please check and try again.</p>';
      return;
    }

    resDiv.innerHTML = data.orders.map(o => `
      <div class="receipt-card" style="margin-bottom:0.8rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.4rem;">
          <strong style="color:#d4af37;">#${o.orderId}</strong>
          <span style="background:rgba(37,211,102,0.18); color:#8ce99a; padding:3px 10px; border-radius:12px; font-size:0.78rem; font-weight:bold;">
            ${o.status}
          </span>
        </div>
        <small style="color:#c2d1ca;">Ordered on: ${o.date}</small><br>
        <div style="margin:0.5rem 0; font-size:0.84rem;">${o.items.replace(/\n/g, '<br>')}</div>
        <strong style="color:#f3d474;">Total COD: ₹${o.total}</strong><br>
        <small style="color:#8ce99a;">🚚 ${o.note}</small>
      </div>
    `).join('');
  } catch (err) {
    resDiv.innerHTML = '<p style="color:#ff6b6b;">⚠️ Unable to fetch status right now. Please chat with us on WhatsApp (+91 63821 04891).</p>';
  }
}