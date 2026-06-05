const CART_KEY = "bookhive_cart";

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

export function addToCart(book) {
  const cart = getCart();
  const existing = cart.find(item => item.id === book.id);
  if (existing) {
    showToast("Already in cart", "info");
    return;
  }
  cart.push({ ...book, quantity: 1 });
  saveCart(cart);
  showToast("Added to cart!", "success");
  updateCartBadge();
}

export function removeFromCart(bookId) {
  const cart = getCart().filter(item => item.id !== bookId);
  saveCart(cart);
}

export function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
}

export function getCartCount() {
  return getCart().length;
}

export function getCartTotal() {
  return getCart().reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
}

export function updateCartBadge() {
  const badges = document.querySelectorAll(".cart-badge");
  const count = getCartCount();
  badges.forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? "inline-flex" : "none";
  });
}

export function showToast(message, type = "success") {
  const existing = document.getElementById("bh-toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.id = "bh-toast";
  toast.className = `bh-toast bh-toast-${type}`;
  toast.innerHTML = `<i class="ti ti-${type === 'success' ? 'check' : type === 'error' ? 'alert-circle' : 'info-circle'}"></i> ${message}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

window.showToast = showToast;
