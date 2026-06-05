import { supabase } from "./supabase.js";
import { updateCartBadge } from "./cart.js";

export function renderNavbar(activePage = "") {
  const nav = document.getElementById("main-navbar");
  if (!nav) return;
  nav.innerHTML = `
    <nav class="navbar">
      <div class="navbar-inner">
        <a href="/index.html" class="navbar-brand">
          <span class="brand-icon"><i class="ti ti-books"></i></span>
          BookHive
        </a>
        <div class="navbar-links" id="nav-links">
          <a href="/index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">Home</a>
          <a href="/shop.html" class="nav-link ${activePage === 'shop' ? 'active' : ''}">Browse</a>
          <a href="/donate.html" class="nav-link ${activePage === 'donate' ? 'active' : ''}">Donate</a>
        </div>
        <div class="navbar-right">
          <a href="/cart.html" class="cart-btn" title="Cart">
            <i class="ti ti-shopping-cart"></i>
            <span class="cart-badge" id="cart-badge-nav" style="display:none">0</span>
          </a>
          <div id="auth-area"></div>
          <button class="hamburger" onclick="document.getElementById('nav-links').classList.toggle('open')">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </nav>
  `;
  updateCartBadge();
  initAuthArea();
}

async function initAuthArea() {
  const area = document.getElementById("auth-area");
  if (!area) return;

  // getSession() reads from localStorage — instant, no network, no 401s
  const { data: { session } } = await supabase.auth.getSession();
  const authUser = session?.user;

  if (!authUser) {
    area.innerHTML = `<a href="/auth.html" class="btn btn-primary btn-sm">Login</a>`;
    return;
  }

  // Show the user immediately from session metadata (no DB round-trip needed)
  const displayName = authUser.user_metadata?.full_name
    || authUser.email?.split("@")[0]
    || "Account";

  // Default to seller dashboard, then correct once DB responds
  let dashUrl = "/seller/dashboard.html";
  area.innerHTML = buildAuthHTML(displayName, dashUrl);

  const ADMIN_EMAIL = "kambirinyawellington@gmail.com";

  // Hardcoded admin — immediately set correct dashboard link
  if (authUser.email === ADMIN_EMAIL) {
    area.innerHTML = buildAuthHTML(displayName, "/admin/index.html");
    return;
  }

  // Background: fetch role from DB to set the right dashboard link
  try {
    const { data: row } = await supabase
      .from("users").select("role,full_name").eq("id", authUser.id).single();
    if (row) {
      dashUrl = row.role === "admin"
        ? "/admin/index.html"
        : "/seller/dashboard.html";
      area.innerHTML = buildAuthHTML(row.full_name || displayName, dashUrl);
    }
  } catch (_) { /* keep the default */ }
}

function buildAuthHTML(name, dashUrl) {
  return `
    <div style="display:flex;align-items:center;gap:0.5rem">
      <a href="${dashUrl}" class="btn btn-ghost btn-sm" style="display:flex;align-items:center;gap:0.4rem">
        <i class="ti ti-user-circle" style="font-size:1.2rem"></i>
        <span style="max-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${name}</span>
      </a>
      <button class="btn btn-outline btn-sm" onclick="signOutNow()">
        <i class="ti ti-logout"></i>
      </button>
    </div>
  `;
}

window.signOutNow = async () => {
  await supabase.auth.signOut();
  window.location.href = "/index.html";
};

export function renderFooter() {
  const footer = document.getElementById("main-footer");
  if (!footer) return;
  footer.innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="/index.html" class="navbar-brand" style="margin-bottom:0.75rem;display:inline-flex">
              <span class="brand-icon"><i class="ti ti-books"></i></span>
              BookHive
            </a>
            <p class="footer-brand-text">Malawi's premier digital and physical book marketplace. Connecting readers with knowledge, one book at a time.</p>
          </div>
          <div>
            <p class="footer-heading">Explore</p>
            <ul class="footer-links">
              <li><a href="/shop.html">Browse Books</a></li>
              <li><a href="/shop.html?format=digital">Digital Books</a></li>
              <li><a href="/shop.html?format=physical">Physical Books</a></li>
              <li><a href="/donate.html">Donate</a></li>
            </ul>
          </div>
          <div>
            <p class="footer-heading">Sellers</p>
            <ul class="footer-links">
              <li><a href="/auth.html?tab=register">Become a Seller</a></li>
              <li><a href="/seller/dashboard.html">Seller Dashboard</a></li>
              <li><a href="/seller/upload.html">Upload a Book</a></li>
            </ul>
          </div>
          <div>
            <p class="footer-heading">Contact</p>
            <ul class="footer-links">
              <li><a href="mailto:kambirinyawellington@gmail.com"><i class="ti ti-mail"></i> Email Us</a></li>
              <li><a href="https://wa.me/265887942211" target="_blank"><i class="ti ti-brand-whatsapp"></i> WhatsApp</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; ${new Date().getFullYear()} BookHive Malawi. All rights reserved.</p>
          <p>Platform commission: 10%</p>
        </div>
      </div>
    </footer>
  `;
}

export function renderBottomNav(activePage = "") {
  const bn = document.getElementById("bottom-nav");
  if (!bn) return;
  bn.innerHTML = `
    <nav class="bottom-nav">
      <div class="bottom-nav-items">
        <a href="/index.html" class="bottom-nav-item ${activePage === 'home' ? 'active' : ''}">
          <i class="ti ti-home"></i><span>Home</span>
        </a>
        <a href="/shop.html" class="bottom-nav-item ${activePage === 'shop' ? 'active' : ''}">
          <i class="ti ti-search"></i><span>Browse</span>
        </a>
        <a href="/cart.html" class="bottom-nav-item ${activePage === 'cart' ? 'active' : ''}">
          <i class="ti ti-shopping-cart"></i><span>Cart</span>
        </a>
        <a href="/dashboard.html" class="bottom-nav-item ${activePage === 'profile' ? 'active' : ''}">
          <i class="ti ti-user"></i><span>Profile</span>
        </a>
      </div>
    </nav>
  `;
}
