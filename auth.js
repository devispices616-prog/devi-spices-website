// Devi Spices — Supabase Auth & Orders Module
const SUPABASE_URL = "https://ccpvoigfuievffeazext.supabase.co";
const SUPABASE_KEY = "sb_publishable_zhkfEkzu0f8CRluMrlMGPg_sjUhzV25";

// Supabase client initialize (CDN script index.html-la add pannanum)
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 1. Sign Up (Email + Password)
async function signUpUser(email, password, fullName) {
  const { data, error } = await sb.auth.signUp({
    email: email,
    password: password,
    options: {
      data: { full_name: fullName }
    }
  });
  if (error) return alert("Sign Up Error: " + error.message);
  showKeralaFX("🪔", "Swagatham!", "Account created! Please check your email inbox to verify.", ["🌼", "🌿", "✨"]);
}

// 2. Login (Email + Password)
async function loginUser(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({
    email: email,
    password: password
  });
  if (error) return alert("Login Error: " + error.message);
  showKeralaFX("🌿", "Vanakkam!", "Welcome back to ദേവി SPICES", ["🌿", "✨", "🪔"], 1800);
setTimeout(() => location.reload(), 1900);
  location.reload();
}

// 3. OTP Login (Magic Link / Email OTP)
async function sendEmailOTP(email) {
  const { data, error } = await sb.auth.signInWithOtp({
    email: email
  });
  if (error) return alert("OTP Error: " + error.message);
  alert("OTP / Login link sent to " + email + "! Check your inbox.");
}

// 4. Forgot Password
async function forgotPassword(email) {
  const { data, error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + "/index.html"
  });
  if (error) return alert("Reset Error: " + error.message);
  alert("Password reset link sent to your email!");
}

// 5. Logout
async function logoutUser() {
  await sb.auth.signOut();
  location.reload();
}

// 6. Save Order to Supabase
async function saveOrderToSupabase(orderDetails) {
  const { data: { user } } = await sb.auth.getUser();
  const { data, error } = await sb.from("orders").insert([{
    user_id: user ? user.id : null,
    customer_name: orderDetails.name,
    phone: orderDetails.phone,
    email: orderDetails.email,
    address: orderDetails.address,
    pincode: orderDetails.pincode,
    items: orderDetails.items,
    total_amount: orderDetails.total,
    payment_method: orderDetails.paymentMethod,
    payment_status: orderDetails.paymentStatus || "Pending",
    razorpay_payment_id: orderDetails.paymentId || null
  }]);
  if (error) {
    console.error("Order save error:", error);
    return false;
  }
  return true;
}

// 7. Fetch Logged-in User's Orders (My Orders Page)
async function getMyOrders() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return [];
  const { data, error } = await sb
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("Fetch orders error:", error);
    return [];
  }
  return data;
}
// UI Modal Controls
function openAuthModal() {
  document.getElementById("ds-auth-modal").style.display = "flex";
  checkAuthState();
}

function closeAuthModal() {
  document.getElementById("ds-auth-modal").style.display = "none";
}

function switchAuthTab(tab) {
  ["login", "signup", "otp", "forgot", "account"].forEach(t => {
    const el = document.getElementById("form-" + t);
    if (el) el.style.display = (t === tab) ? "block" : "none";
  });
  ["login", "signup", "otp"].forEach(t => {
    const btn = document.getElementById("tab-" + t);
    if (btn) {
      btn.style.background = (t === tab) ? "#1b4332" : "#f0f0f0";
      btn.style.color = (t === tab) ? "#fff" : "#333";
    }
  });
  document.getElementById("ds-auth-tabs").style.display = (tab === "account" || tab === "forgot") ? "none" : "flex";
}

function handleLogin() {
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-password").value;
  if (!email || !pass) return alert("Please enter email and password.");
  loginUser(email, pass);
}

function handleSignUp() {
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const pass = document.getElementById("signup-password").value;
  if (!name || !email || pass.length < 6) return alert("Fill all details (password min 6 chars).");
  signUpUser(email, pass, name);
}

function handleOTP() {
  const email = document.getElementById("otp-email").value.trim();
  if (!email) return alert("Enter your email.");
  sendEmailOTP(email);
}

function handleForgot() {
  const email = document.getElementById("forgot-email").value.trim();
  if (!email) return alert("Enter your registered email.");
  forgotPassword(email);
}

async function checkAuthState() {
  const { data: { user } } = await sb.auth.getUser();
  const btn = document.getElementById("ds-account-btn");
  if (user) {
    btn.innerText = "👤 My Account";
    document.getElementById("ds-user-greeting").innerText = "Welcome, " + (user.user_metadata?.full_name || user.email);
    switchAuthTab("account");
    const orders = await getMyOrders();
    const listEl = document.getElementById("ds-orders-list");
    if (orders.length === 0) {
      listEl.innerHTML = "<p style='color:#666;'>No orders placed yet.</p>";
    } else {
      listEl.innerHTML = orders.map(o => `
        <div style="border:1px solid #eee; border-radius:8px; padding:10px; margin-bottom:8px;">
          <strong>₹${o.total_amount}</strong> — <span style="color:#1b4332; font-weight:600;">${o.order_status}</span><br>
          <small style="color:#666;">${new Date(o.created_at).toLocaleDateString()} | Payment: ${o.payment_status}</small>
        </div>
      `).join("");
    }
  } else {
    btn.innerText = "👤 Login / My Orders";
    switchAuthTab("login");
  }
}

window.addEventListener("DOMContentLoaded", checkAuthState);