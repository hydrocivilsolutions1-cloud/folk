<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>My Listings — BookHive</title>
  <link rel="stylesheet" href="/src/style.css"/>
</head>
<body>
<div id="main-navbar"></div>
<div class="welcome-banner" style="padding:1.5rem 0">
  <div class="container"><h1>My Book Listings</h1></div>
</div>
<div class="layout-with-sidebar">
  <nav class="sidebar">
    <a href="/seller/dashboard.html" class="sidebar-link"><i class="ti ti-layout-dashboard"></i> Overview</a>
    <a href="/seller/listings.html" class="sidebar-link active"><i class="ti ti-books"></i> My Books</a>
    <a href="/seller/upload.html" class="sidebar-link"><i class="ti ti-upload"></i> Upload Book</a>
    <a href="/seller/orders.html" class="sidebar-link"><i class="ti ti-package"></i> Orders</a>
    <a href="/seller/earnings.html" class="sidebar-link"><i class="ti ti-coin"></i> Earnings</a>
    <div style="margin-top:auto;padding-top:1rem"><button class="sidebar-link" onclick="window.signOutNow()" style="width:100%;text-align:left"><i class="ti ti-logout"></i> Sign Out</button></div>
  </nav>
  <main class="main-content">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem">
      <h2>All Books</h2>
      <a href="/seller/upload.html" class="btn btn-primary btn-sm"><i class="ti ti-plus"></i> Upload New</a>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Cover</th><th>Title</th><th>Format</th><th>Price</th><th>Status</th><th>Sales</th><th>Actions</th></tr></thead>
        <tbody id="listings-table"><tr><td colspan="7" style="text-align:center;color:var(--gray-500)">Loading…</td></tr></tbody>
      </table>
    </div>
  </main>
</div>
<div id="main-footer"></div>
<div id="bottom-nav"></div>
<!-- Edit Modal -->
<div class="modal-overlay" id="edit-modal">
  <div class="modal">
    <div class="modal-header"><p class="modal-title">Edit Book</p><button onclick="closeModal()" class="btn btn-ghost btn-icon"><i class="ti ti-x"></i></button></div>
    <div id="edit-form"></div>
  </div>
</div>
<script type="module">
import { renderNavbar, renderFooter, renderBottomNav } from "/src/js/navbar.js";
import { supabase } from "/src/js/supabase.js";
import { requireAuth, getUserSafe } from "/src/js/auth.js";
import { formatPrice, formatStatus } from "/src/js/utils.js";
import { showToast } from "/src/js/cart.js";

renderNavbar(); renderFooter(); renderBottomNav();
const user = await getUserSafe("seller");
if (user) loadListings(user.id);
else window.location.href = "/auth.html";

async function loadListings(uid) {
  const { data } = await supabase.from("books").select("*").eq("seller_id",uid).order("created_at",{ascending:false});
  const tb = document.getElementById("listings-table");
  if (!data||!data.length) { tb.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--gray-500)">No books listed yet. <a href="/seller/upload.html" style="color:var(--sky-dark)">Upload your first book!</a></td></tr>'; return; }
  tb.innerHTML = data.map(b=>`<tr>
    <td><img src="${b.cover_url||'https://placehold.co/40x55/e0f2fe/38bdf8?text=Book'}" style="width:40px;height:55px;object-fit:cover;border-radius:6px"/></td>
    <td><p style="font-family:var(--font-heading);font-weight:700;font-size:0.9rem">${b.title}</p><p style="font-size:0.78rem;color:var(--gray-500)">${b.author||''}</p></td>
    <td><span class="badge badge-info">${b.format||'digital'}</span></td>
    <td style="font-family:var(--font-heading);font-weight:700;color:var(--sky-dark)">${formatPrice(b.price)}</td>
    <td>${formatStatus(b.status)}</td>
    <td>${b.total_sales||0}</td>
    <td style="display:flex;gap:0.4rem">
      <button class="btn btn-outline btn-sm" onclick="editBook('${b.id}')"><i class="ti ti-edit"></i></button>
      <button class="btn btn-danger btn-sm" onclick="deleteBook('${b.id}')"><i class="ti ti-trash"></i></button>
    </td>
  </tr>`).join("");
}

window.editBook = async (id) => {
  const { data: b } = await supabase.from("books").select("*").eq("id",id).single();
  if (!b) return;
  document.getElementById("edit-form").innerHTML = `
    <div class="form-group"><label class="form-label">Title</label><input id="e-title" class="form-input" value="${b.title||''}"/></div>
    <div class="form-group"><label class="form-label">Price (MWK)</label><input id="e-price" type="number" class="form-input" value="${b.price||0}"/></div>
    <div class="form-group"><label class="form-label">Description</label><textarea id="e-desc" class="form-textarea">${b.description||''}</textarea></div>
    <div class="form-group"><label class="form-label">Cover URL</label><input id="e-cover" class="form-input" value="${b.cover_url||''}"/></div>
    <div style="display:flex;gap:0.5rem;justify-content:flex-end;margin-top:1rem">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveBook('${id}')"><i class="ti ti-check"></i> Save</button>
    </div>
  `;
  document.getElementById("edit-modal").classList.add("open");
};

window.saveBook = async (id) => {
  const { error } = await supabase.from("books").update({
    title: document.getElementById("e-title").value,
    price: parseFloat(document.getElementById("e-price").value)||0,
    description: document.getElementById("e-desc").value,
    cover_url: document.getElementById("e-cover").value,
  }).eq("id", id);
  if (error) showToast("Error: "+error.message,"error");
  else { showToast("Book updated!","success"); closeModal(); loadListings(user.id); }
};

window.deleteBook = async (id) => {
  if (!confirm("Delete this book? This cannot be undone.")) return;
  await supabase.from("books").delete().eq("id",id);
  showToast("Book deleted","info"); loadListings(user.id);
};

window.closeModal = () => document.getElementById("edit-modal").classList.remove("open");
</script>
</body>
</html>
