import { PAYCHANGU_KEY } from "./supabase.js";

const PENDING_KEY = "bh_pending_order";

export function storePendingOrder(data) {
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(data));
}

export function getPendingOrder() {
  try {
    return JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null");
  } catch {
    return null;
  }
}

export function clearPendingOrder() {
  sessionStorage.removeItem(PENDING_KEY);
}

export function generateTxRef(prefix = "BH") {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000000000) + 1}`;
}

export function triggerPaychanguCheckout({ txRef, amount, currency = "MWK", callbackUrl, returnUrl, customer, customization }) {
  PaychanguCheckout({
    "public_key": PAYCHANGU_KEY,
    "tx_ref": txRef,
    "amount": amount,
    "currency": currency,
    "callback_url": callbackUrl,
    "return_url": returnUrl,
    "customer": {
      "email": customer.email,
      "first_name": customer.first_name,
      "last_name": customer.last_name,
    },
    "customization": {
      "title": customization.title,
      "description": customization.description,
    },
    "meta": {
      "uuid": txRef,
      "response": "BookHive"
    }
  });
}
