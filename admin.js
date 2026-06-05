<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Seller Dashboard — BookHive</title>
  <link rel="stylesheet" href="/src/style.css"/>
</head>
<body>
<div id="main-navbar"></div>
<div class="welcome-banner">
  <div class="container">
    <h1 id="seller-greeting">Seller Dashboard</h1>
    <p>Manage your books, orders and earnings</p>
    <div class="banner-stats">
      <span class="banner-stat-pill"><i class="ti ti-books"></i> <strong id="s-books">—</strong> Books</span>
      <span class="banner-stat-pill"><i class="ti ti-package"></i> <strong id="s-orders">—</strong> Orders</span>
      <span class="banner-stat-pill"><i class="ti ti-coin"></i> <strong id="s-earned">—</strong> Earned</span>
      <span class="banner-stat-pill"><i class="ti ti-trending-up"></i> <strong id="s-sales">—</strong> Sales</span>
    </div>
  </div>
</div>
<div class="layout-with-sidebar">
  <nav class="sidebar">
    <a href="/seller/dashboard.html" class="sidebar-link active"><i class="ti ti-layout-dashboard"></i> Overview</a>
    <a href="/seller/listings.html" class="sidebar-link"><i class="ti ti-books"></i> My Books</a>
    <a href="/seller/upload.html" class="sidebar-link"><i class="ti ti-upload"></i> Upload Book</a>
    <a href="/seller/orders.html" class="sidebar-link"><i class="ti ti-package"></i> Sales</a>
    <a href="/seller/earnings.html" class="sidebar-link"><i class="ti ti-coin"></i> Earnings</a>
    <a href="#purchases" class="sidebar-link" onclick="showPurchases(this)"><i class="ti ti-shopping-bag"></i> My Purchases</a>
    <a href="#wishlist" class="sidebar-link" onclick="showWishlist(this)"><i class="ti ti-heart"></i> Wishlist</a>
    <div style="margin-top:auto;padding-top:1rem">
      <button class="sidebar-link" onclick="window.signOutNow()" style="width:100%;text-align:left"><i class="ti ti-logout"></i> Sign Out</button>
    </div>
  </nav>
  <main class="main-content">
    <div class="admin-stats-grid" id="stat-cards">
      <div class="admin-stat-card"><div class="stat-icon"><i class="ti ti-books"></i></div><div class="stat-value" id="sc-books">—</div><div class="stat-label">Total Books</div></div>
      <div class="admin-stat-card"><div class="stat-icon"><i class="ti ti-check"></i></div><div class="stat-value" id="sc-approved">—</div><div class="stat-label">Approved</div></div>
      <div class="admin-stat-card"><div class="stat-icon"><i class="ti ti-clock"></i></div><div class="stat-value" id="sc-pending">—</div><div class="stat-label">Pending Review</div></div>
      <div class="admin-stat-card"><div class="stat-icon"><i class="ti ti-coin"></i></div><div class="stat-value" id="sc-earned">—</div><div class="stat-label">Total Earned (MWK)</div></div>
    </div>

    <div class="grid-2" style="margin-top:0">
      <div class="card">
        <div class="card-header"><p class="card-title">Recent Sales</p></div>
        <div id="recent-orders"><div style="color:var(--gray-500)">Loading…</div></div>
        <a href="/seller/orders.html" class="btn btn-outline btn-sm" style="margin-top:1rem">View All Sales</a>
      </div>
      <div class="card">
        <div class="card-header"><p class="card-title">Quick Actions</p></div>
        <div style="display:flex;flex-direction:column;gap:0.5rem">
          <a href="/seller/upload.html" class="btn btn-primary"><i class="ti ti-upload"></i> Upload New Book</a>
          <a href="/seller/listings.html" class="btn btn-outline"><i class="ti ti-books"></i> Manage Listings</a>
          <a href="/seller/earnings.html" class="btn btn-outline"><i class="ti ti-coin"></i> Request Withdrawal</a>
          <a href="/shop.html" class="btn btn-outline"><i class="ti ti-shopping-bag"></i> Browse &amp; Buy Books</a>
        </div>
      </div>
    </div>

    <!-- My Purchases panel (hidden by default) -->
    <div id="panel-purchases" style="display:none;margin-top:1.25rem">
      <h2 style="margin-bottom:1.25rem">My Purchases</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Date</th><th>Amount</th><th>Status</th><th></th></tr></thead>
          <tbody id="purchases-table"><tr><td colspan="5" style="text-align:center;color:var(--gray-500)">Loading…</td></tr></tbody>
        </table>
      </div>
    </div>

    <!-- Wishlist panel (hidden by default) -->
    <div id="panel-wishlist" style="display:none;margin-top:1.25rem">
      <h2 style="margin-bottom:1.25rem">My Wishlist</h2>
      <div id="wishlist-grid" class="books-grid"></div>
    </div>
  </main>
</div>
<div id="main-footer"></div>
<div id="bottom-nav"></div>
<script type="module">
import { renderNavbar, renderFooter, renderBottomNav } from "/src/js/navbar.js";
import { supabase } from "/src/js/supabase.js";
import { requireAuth, getUserSafe } from "/src/js/auth.js";
import { formatPrice, formatDate, formatStatus, createBookCard } from "/src/js/utils.js";

renderNavbar(); renderFooter(); renderBottomNav("profile");

const user = await getUserSafe("seller");
if (!user) {
  window.location.href = "/auth.html";
} else {
  const uid = user.id;
  document.getElementById("seller-greeting").textContent = `Hello, ${user.full_name?.split(" ")[0]||"User"}!`;

  const [books, orders, profile] = await Promise.all([
    supabase.from("books").select("id,status").eq("seller_id", uid),
    supabase.from("order_items").select("*").eq("seller_id", uid),
    supabase.from("seller_profiles").select("*").eq("user_id", uid).single()
  ]);
  const total = (books.data||[]).length;
  const approved = (books.data||[]).filter(b=>b.status==="approved").length;
  const pending = (books.data||[]).filter(b=>b.status==="pending").length;
  const earned = (orders.data||[]).reduce((s,o)=>s+Number(o.price||0)*(1-0.1),0);
  document.getElementById("sc-books").textContent = total;
  document.getElementById("sc-approved").textContent = approved;
  document.getElementById("sc-pending").textContent = pending;
  document.getElementById("sc-earned").textContent = Math.round(earned).toLocaleString();
  document.getElementById("s-books").textContent = total;
  document.getElementById("s-orders").textContent = (orders.data||[]).length;
  document.getElementById("s-earned").textContent = formatPrice(Math.round(earned));
  document.getElementById("s-sales").textContent = profile.data?.total_sales||0;

  const { data: recentOrders } = await supabase.from("order_items").select("*,orders(created_at,status),books(title)").eq("seller_id",uid).order("orders(created_at)",{ascending:false}).limit(5);
  const ro = document.getElementById("recent-orders");
  if (!recentOrders||!recentOrders.length) { ro.innerHTML = '<p style="color:var(--gray-500);font-size:0.9rem">No sales yet</p>'; }
  else { ro.innerHTML = recentOrders.map(o=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem 0;border-bottom:1px solid var(--sky-light)"><div><p style="font-family:var(--font-heading);font-weight:600;font-size:0.88rem">${o.books?.title||'Book'}</p><p style="font-size:0.78rem;color:var(--gray-500)">${formatDate(o.orders?.created_at)}</p></div><div style="text-align:right"><p style="font-family:var(--font-heading);font-weight:700;color:var(--sky-dark);font-size:0.88rem">${formatPrice(o.price)}</p>${formatStatus(o.orders?.status)}</div></div>`).join(""); }

  window.showPurchases = async (el) => {
    document.querySelectorAll(".sidebar-link").forEach(l=>l.classList.remove("active"));
    el.classList.add("active");
    document.getElementById("stat-cards").style.display = "none";
    document.getElementById("panel-purchases").style.display = "block";
    document.getElementById("panel-wishlist").style.display = "none";
    const { data } = await supabase.from("orders").select("*").eq("buyer_id", uid).order("created_at",{ascending:false});
    const tb = document.getElementById("purchases-table");
    if (!data||!data.length) { tb.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--gray-500)">No purchases yet. <a href="/shop.html" style="color:var(--sky-dark)">Browse books!</a></td></tr>'; return; }
    tb.innerHTML = data.map(o=>`<tr><td style="font-family:var(--font-heading);font-weight:600">#${o.id.slice(0,8)}</td><td>${formatDate(o.created_at)}</td><td style="font-family:var(--font-heading);font-weight:700;color:var(--sky-dark)">${formatPrice(o.total_amount)}</td><td>${formatStatus(o.status)}</td><td><a href="/success.html?ref=${o.payment_reference}" class="btn btn-outline btn-sm">View</a></td></tr>`).join("");
  };

  window.showWishlist = async (el) => {
    document.querySelectorAll(".sidebar-link").forEach(l=>l.classList.remove("active"));
    el.classList.add("active");
    document.getElementById("stat-cards").style.display = "none";
    document.getElementById("panel-purchases").style.display = "none";
    document.getElementById("panel-wishlist").style.display = "block";
    const { data } = await supabase.from("wishlists").select("*,books(*)").eq("user_id", uid);
    const grid = document.getElementById("wishlist-grid");
    if (!data||!data.length) { grid.innerHTML = '<div class="empty-state"><i class="ti ti-heart"></i><p>Your wishlist is empty</p></div>'; return; }
    grid.innerHTML = data.map(w=>w.books ? createBookCard(w.books) : "").join("");
  };
}
</script>
</body>
</html>
