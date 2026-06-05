<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>My Orders — BookHive Seller</title>
  <link rel="stylesheet" href="/src/style.css"/>
</head>
<body>
<div id="main-navbar"></div>
<div class="welcome-banner" style="padding:1.5rem 0"><div class="container"><h1>Orders for My Books</h1></div></div>
<div class="layout-with-sidebar">
  <nav class="sidebar">
    <a href="/seller/dashboard.html" class="sidebar-link"><i class="ti ti-layout-dashboard"></i> Overview</a>
    <a href="/seller/listings.html" class="sidebar-link"><i class="ti ti-books"></i> My Books</a>
    <a href="/seller/upload.html" class="sidebar-link"><i class="ti ti-upload"></i> Upload Book</a>
    <a href="/seller/orders.html" class="sidebar-link active"><i class="ti ti-package"></i> Orders</a>
    <a href="/seller/earnings.html" class="sidebar-link"><i class="ti ti-coin"></i> Earnings</a>
    <div style="margin-top:auto;padding-top:1rem"><button class="sidebar-link" onclick="window.signOutNow()" style="width:100%;text-align:left"><i class="ti ti-logout"></i> Sign Out</button></div>
  </nav>
  <main class="main-content">
    <h2 style="margin-bottom:1.25rem">Order History</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Book</th><th>Buyer</th><th>Price</th><th>Commission</th><th>Your Earnings</th><th>Date</th><th>Status</th></tr></thead>
        <tbody id="orders-tb"><tr><td colspan="7" style="text-align:center;color:var(--gray-500)">Loading…</td></tr></tbody>
      </table>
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

renderNavbar(); renderFooter(); renderBottomNav();
const user = await getUserSafe("seller");
if (!user) window.location.href = "/auth.html";
else {
  const { data } = await supabase.from("order_items").select("*,books(title,cover_url),orders(created_at,status,buyer_id),users!order_items_seller_id_fkey(full_name)").eq("seller_id",user.id).order("orders(created_at)",{ascending:false});
  const tb = document.getElementById("orders-tb");
  if (!data||!data.length) { tb.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--gray-500)">No sales yet</td></tr>'; }
  else {
    const buyerIds = [...new Set(data.map(o=>o.orders?.buyer_id).filter(Boolean))];
    let buyerMap = {};
    if (buyerIds.length) {
      const {data:buyers} = await supabase.from("users").select("id,full_name").in("id",buyerIds);
      (buyers||[]).forEach(b=>buyerMap[b.id]=b.full_name);
    }
    tb.innerHTML = data.map(o=>{
      const earn = Number(o.price||0)*(1-Number(o.commission_amount||0)/Number(o.price||1));
      return `<tr><td><div style="display:flex;align-items:center;gap:0.5rem"><img src="${o.books?.cover_url||'https://placehold.co/32x44/e0f2fe/38bdf8?text=B'}" style="width:32px;height:44px;object-fit:cover;border-radius:4px"/><span style="font-family:var(--font-heading);font-weight:600;font-size:0.88rem">${o.books?.title||'Book'}</span></div></td><td style="font-size:0.88rem">${buyerMap[o.orders?.buyer_id]||'Buyer'}</td><td style="font-family:var(--font-heading);font-weight:700;color:var(--sky-dark)">${formatPrice(o.price)}</td><td style="color:#ef4444;font-size:0.88rem">-${formatPrice(o.commission_amount||0)}</td><td style="font-family:var(--font-heading);font-weight:700;color:#22c55e">${formatPrice(Number(o.price||0)-Number(o.commission_amount||0))}</td><td style="font-size:0.82rem;color:var(--gray-500)">${formatDate(o.orders?.created_at)}</td><td>${formatStatus(o.orders?.status)}</td></tr>`;
    }).join("");
  }
}
</script>
</body>
</html>
