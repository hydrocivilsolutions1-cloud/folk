import { renderNavbar, renderFooter } from "./navbar.js";
import { supabase } from "./supabase.js";
import { requireAdmin } from "./auth.js";

export async function initAdmin(activePage = "") {
  renderNavbar();
  renderFooter();
  const user = await requireAdmin();
  if (!user) return null;
  renderAdminSidebar(activePage);
  return user;
}

export function renderAdminSidebar(activePage) {
  const el = document.getElementById("admin-sidebar");
  if (!el) return;
  const links = [
    { href: "/admin/index.html", icon: "layout-dashboard", label: "Dashboard", id: "dashboard" },
    { href: "/admin/users.html", icon: "users", label: "Users", id: "users" },
    { href: "/admin/books.html", icon: "books", label: "Books", id: "books" },
    { href: "/admin/orders.html", icon: "package", label: "Orders", id: "orders" },
    { href: "/admin/finances.html", icon: "coin", label: "Finances", id: "finances" },
    { href: "/admin/sellers.html", icon: "store", label: "Sellers", id: "sellers" },
    { href: "/admin/reviews.html", icon: "star", label: "Reviews", id: "reviews" },
    { href: "/admin/categories.html", icon: "category", label: "Categories", id: "categories" },
    { href: "/admin/settings.html", icon: "settings", label: "Settings", id: "settings" },
  ];
  el.innerHTML = `
    <div style="margin-bottom:1.5rem">
      <a href="/index.html" class="navbar-brand" style="padding:0">
        <span class="brand-icon"><i class="ti ti-books"></i></span>
        BookHive Admin
      </a>
    </div>
    ${links.map(l => `<a href="${l.href}" class="sidebar-link ${activePage === l.id ? 'active' : ''}"><i class="ti ti-${l.icon}"></i> ${l.label}</a>`).join("")}
    <div style="margin-top:auto;padding-top:1rem">
      <button class="sidebar-link" onclick="window.signOutNow()" style="width:100%;text-align:left"><i class="ti ti-logout"></i> Sign Out</button>
    </div>
  `;
}

export function formatPrice(amount) {
  return `MWK ${Number(amount||0).toLocaleString()}`;
}
