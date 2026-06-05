<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Earnings — BookHive Seller</title>
  <link rel="stylesheet" href="/src/style.css"/>
</head>
<body>
<div id="main-navbar"></div>
<div class="welcome-banner" style="padding:1.5rem 0"><div class="container"><h1>Earnings &amp; Withdrawals</h1></div></div>
<div class="layout-with-sidebar">
  <nav class="sidebar">
    <a href="/seller/dashboard.html" class="sidebar-link"><i class="ti ti-layout-dashboard"></i> Overview</a>
    <a href="/seller/listings.html" class="sidebar-link"><i class="ti ti-books"></i> My Books</a>
    <a href="/seller/upload.html" class="sidebar-link"><i class="ti ti-upload"></i> Upload Book</a>
    <a href="/seller/orders.html" class="sidebar-link"><i class="ti ti-package"></i> Orders</a>
    <a href="/seller/earnings.html" class="sidebar-link active"><i class="ti ti-coin"></i> Earnings</a>
    <div style="margin-top:auto;padding-top:1rem"><button class="sidebar-link" onclick="window.signOutNow()" style="width:100%;text-align:left"><i class="ti ti-logout"></i> Sign Out</button></div>
  </nav>
  <main class="main-content">
    <div class="admin-stats-grid">
      <div class="admin-stat-card"><div class="stat-icon"><i class="ti ti-coin"></i></div><div class="stat-value" id="e-total">—</div><div class="stat-label">Total Earned (MWK)</div></div>
      <div class="admin-stat-card"><div class="stat-icon"><i class="ti ti-wallet"></i></div><div class="stat-value" id="e-available">—</div><div class="stat-label">Available Balance</div></div>
      <div class="admin-stat-card"><div class="stat-icon"><i class="ti ti-clock"></i></div><div class="stat-value" id="e-pending">—</div><div class="stat-label">Pending Withdrawals</div></div>
      <div class="admin-stat-card"><div class="stat-icon"><i class="ti ti-check"></i></div><div class="stat-value" id="e-paid">—</div><div class="stat-label">Total Paid Out</div></div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.25rem">
      <div class="card">
        <div class="card-header"><p class="card-title"><i class="ti ti-cash"></i> Request Withdrawal</p></div>
        <p style="font-size:0.88rem;color:var(--gray-500);margin-bottom:1rem">Withdrawals are processed within 3–5 business days via mobile money.</p>
        <div class="form-group"><label class="form-label">Amount (MWK) *</label><input id="w-amount" type="number" class="form-input" placeholder="e.g. 5000" min="500"/></div>
        <div class="form-group"><label class="form-label">Mobile Money Number *</label><input id="w-number" class="form-input" placeholder="+265 …"/></div>
        <button class="btn btn-primary btn-full" onclick="requestWithdrawal()" id="w-btn"><i class="ti ti-arrow-right"></i> Request Withdrawal</button>
      </div>
      <div class="card">
        <div class="card-header"><p class="card-title">Withdrawal History</p></div>
        <div id="w-history"><div style="color:var(--gray-500)">Loading…</div></div>
      </div>
    </div>
  </main>
</div>
<div id="main-footer"></div>
<div id="bottom-nav"></div>
<script type="module">
import { renderNavbar, renderFooter, renderBottomNav } from "/src/js/navbar.js";
import { supabase } from "/src/js/supabase.js";
import { requireAuth, getUserSafe } from "/src/js/auth.js";
import { formatPrice, formatDate, formatStatus } from "/src/js/utils.js";
import { showToast } from "/src/js/cart.js";

renderNavbar(); renderFooter(); renderBottomNav();
const user = await getUserSafe("seller");
if (!user) window.location.href = "/auth.html";
else loadEarnings(user.id);

async function loadEarnings(uid) {
  const [{ data: items }, { data: withdrawals }, { data: profile }] = await Promise.all([
    supabase.from("order_items").select("price,commission_amount").eq("seller_id",uid),
    supabase.from("withdrawals").select("*").eq("seller_id",uid).order("requested_at",{ascending:false}),
    supabase.from("seller_profiles").select("total_earned").eq("user_id",uid).single()
  ]);
  const totalEarned = (items||[]).reduce((s,o)=>s+Number(o.price||0)-Number(o.commission_amount||0),0);
  const pendingWd = (withdrawals||[]).filter(w=>w.status==="pending").reduce((s,w)=>s+Number(w.amount||0),0);
  const paidOut = (withdrawals||[]).filter(w=>w.status==="paid").reduce((s,w)=>s+Number(w.amount||0),0);
  document.getElementById("e-total").textContent = Math.round(totalEarned).toLocaleString();
  document.getElementById("e-available").textContent = Math.round(totalEarned-pendingWd-paidOut).toLocaleString();
  document.getElementById("e-pending").textContent = Math.round(pendingWd).toLocaleString();
  document.getElementById("e-paid").textContent = Math.round(paidOut).toLocaleString();

  const wh = document.getElementById("w-history");
  if (!withdrawals||!withdrawals.length) { wh.innerHTML = '<p style="color:var(--gray-500);font-size:0.9rem">No withdrawals yet</p>'; }
  else { wh.innerHTML = withdrawals.map(w=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid var(--sky-light)"><div><p style="font-family:var(--font-heading);font-weight:700;color:var(--sky-dark)">${formatPrice(w.amount)}</p><p style="font-size:0.78rem;color:var(--gray-500)">${formatDate(w.requested_at)}</p></div>${formatStatus(w.status)}</div>`).join(""); }
}

window.requestWithdrawal = async () => {
  const amount = parseFloat(document.getElementById("w-amount").value)||0;
  const number = document.getElementById("w-number").value.trim();
  if (amount < 500) { showToast("Minimum withdrawal is MWK 500","error"); return; }
  if (!number) { showToast("Please enter your mobile money number","error"); return; }
  const btn = document.getElementById("w-btn");
  btn.disabled = true;
  const { error } = await supabase.from("withdrawals").insert({ seller_id: user.id, amount, status: "pending" });
  if (error) showToast("Error: "+error.message,"error");
  else { showToast("Withdrawal request submitted!","success"); loadEarnings(user.id); }
  btn.disabled = false;
};
</script>
</body>
</html>
