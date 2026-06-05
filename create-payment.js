<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Users — BookHive Admin</title>
  <link rel="stylesheet" href="/src/style.css"/>
  <style>body{visibility:hidden}</style>
</head>
<body>
<div id="main-navbar"></div>
<div class="admin-layout">
  <aside class="admin-sidebar" id="admin-sidebar"></aside>
  <main class="admin-content">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem">
      <h2>Users</h2>
      <div style="display:flex;gap:0.5rem">
        <input id="search-users" class="form-input" style="border-radius:var(--radius-input);width:240px" placeholder="Search by name or email…" oninput="filterUsers()"/>
        <select id="role-filter" class="form-select" style="width:140px;border-radius:var(--radius-input)" onchange="filterUsers()">
          <option value="">All Roles</option>
          <option value="buyer">Buyers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </select>
      </div>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
        <tbody id="users-tb"><tr><td colspan="6" style="text-align:center;color:var(--gray-500)">Loading…</td></tr></tbody>
      </table>
    </div>
  </main>
</div>
<div id="main-footer"></div>
<script type="module">
import { initAdmin } from "/src/js/admin.js";
import { supabase } from "/src/js/supabase.js";
import { formatDate, formatStatus } from "/src/js/utils.js";
import { showToast } from "/src/js/cart.js";

await initAdmin("users");
let allUsers = [];

const { data } = await supabase.from("users").select("*").order("created_at",{ascending:false});
allUsers = data || [];
renderUsers(allUsers);

function renderUsers(users) {
  const tb = document.getElementById("users-tb");
  if (!users.length) { tb.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--gray-500)">No users found</td></tr>'; return; }
  tb.innerHTML = users.map(u=>`<tr>
    <td><div style="display:flex;align-items:center;gap:0.5rem"><div style="width:32px;height:32px;border-radius:50%;background:var(--sky-light);display:flex;align-items:center;justify-content:center;color:var(--sky-dark);font-size:0.9rem;font-weight:700">${(u.full_name||'U')[0].toUpperCase()}</div>${u.full_name||'—'}</div></td>
    <td style="font-size:0.88rem;color:var(--gray-500)">${u.email||'—'}</td>
    <td><span class="badge badge-info">${u.role||'buyer'}</span></td>
    <td>${formatStatus(u.status||'active')}</td>
    <td style="font-size:0.82rem;color:var(--gray-500)">${formatDate(u.created_at)}</td>
    <td style="display:flex;gap:0.4rem">
      <button class="btn btn-outline btn-sm" onclick="changeRole('${u.id}','${u.role||"buyer"}')"><i class="ti ti-edit"></i> Role</button>
      ${u.status==='banned'?`<button class="btn btn-success btn-sm" onclick="toggleBan('${u.id}','active')">Unban</button>`:`<button class="btn btn-danger btn-sm" onclick="toggleBan('${u.id}','banned')">Ban</button>`}
    </td>
  </tr>`).join("");
}

window.filterUsers = () => {
  const q = document.getElementById("search-users").value.toLowerCase();
  const role = document.getElementById("role-filter").value;
  let filtered = allUsers.filter(u => !q || (u.full_name||"").toLowerCase().includes(q) || (u.email||"").toLowerCase().includes(q));
  if (role) filtered = filtered.filter(u => u.role === role);
  renderUsers(filtered);
};

window.changeRole = async (id, currentRole) => {
  const roles = ["buyer","seller","admin"];
  const next = roles[(roles.indexOf(currentRole)+1)%roles.length];
  if (!confirm(`Change role to "${next}"?`)) return;
  await supabase.from("users").update({role:next}).eq("id",id);
  showToast(`Role changed to ${next}`,"success");
  const {data} = await supabase.from("users").select("*").order("created_at",{ascending:false});
  allUsers = data||[]; filterUsers();
};

window.toggleBan = async (id, status) => {
  if (!confirm(status==="banned"?"Ban this user?":"Unban this user?")) return;
  await supabase.from("users").update({status}).eq("id",id);
  showToast(status==="banned"?"User banned":"User unbanned","info");
  const {data} = await supabase.from("users").select("*").order("created_at",{ascending:false});
  allUsers = data||[]; filterUsers();
};
</script>
</body>
</html>
