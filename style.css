import { supabase } from "./supabase.js";

export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getUser() {
  const session = await getSession();
  if (!session) return null;
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", session.user.id)
    .single();
  if (error) return null;
  return data;
}

// Race-condition-safe version: retries once, self-heals by creating the users
// row if the Supabase trigger hasn't fired yet (common right after sign-up).
// NEVER returns null for an authenticated user — falls back to auth metadata
// to prevent redirect loops between the dashboard and auth pages.
export async function getUserSafe(defaultRole = "seller") {
  let user = await getUser();
  if (user) return user;

  // Wait and retry once
  await new Promise(r => setTimeout(r, 1500));
  user = await getUser();
  if (user) return user;

  // Still missing — get auth identity
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) return null; // truly not authenticated

  // Try to create the missing row
  await supabase.from("users").upsert({
    id: authUser.id,
    email: authUser.email,
    full_name: authUser.user_metadata?.full_name || "",
    role: defaultRole,
  });
  await supabase.from("seller_profiles").upsert({ user_id: authUser.id });

  // Try one more time after upsert
  user = await getUser();
  if (user) return user;

  // Row still unreachable (RLS timing etc.) — return synthetic user from auth
  // metadata so the dashboard can load and no redirect loop occurs.
  return {
    id: authUser.id,
    email: authUser.email,
    full_name: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "User",
    role: defaultRole,
    status: "active",
  };
}

export async function requireAuth(redirectTo = "/auth.html") {
  const session = await getSession();
  if (!session) {
    window.location.href = redirectTo;
    return null;
  }
  return session;
}

export async function requireRole(role, redirectTo = "/dashboard.html") {
  const user = await getUser();
  if (!user || user.role !== role) {
    window.location.href = redirectTo;
    return null;
  }
  return user;
}

const ADMIN_EMAIL = "kambirinyawellington@gmail.com";

export async function requireAdmin() {
  document.body.style.visibility = "hidden";
  const { data: { session } } = await supabase.auth.getSession();
  // Hardcoded admin check — works even if DB role hasn't been set yet
  if (session?.user?.email === ADMIN_EMAIL) {
    document.body.style.visibility = "visible";
    return session.user;
  }
  const user = await getUser();
  if (!user || user.role !== "admin") {
    window.location.href = "/index.html";
    return null;
  }
  document.body.style.visibility = "visible";
  return user;
}

export async function signOut() {
  await supabase.auth.signOut();
  window.location.href = "/index.html";
}

export function renderAuthNav(user) {
  const authArea = document.getElementById("auth-area");
  if (!authArea) return;
  if (user) {
    authArea.innerHTML = `
      <a href="${user.role === 'admin' ? '/admin/index.html' : '/seller/dashboard.html'}" 
         class="nav-link">
        <i class="ti ti-user-circle"></i> ${user.full_name || "Account"}
      </a>
      <button onclick="signOutUser()" class="btn btn-ghost nav-link">Sign Out</button>
    `;
  } else {
    authArea.innerHTML = `
      <a href="/auth.html" class="btn btn-primary btn-sm">Login / Register</a>
    `;
  }
}

window.signOutUser = async () => {
  await supabase.auth.signOut();
  window.location.href = "/index.html";
};
