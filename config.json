import { createHmac } from "crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const webhookSecret = process.env.PAYCHANGU_WEBHOOK_SECRET;
  const signature = req.headers["signature"] || req.headers["x-signature"];

  let rawBody;
  if (typeof req.body === "string") {
    rawBody = req.body;
  } else {
    rawBody = JSON.stringify(req.body);
  }

  if (webhookSecret && signature) {
    const computed = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    if (computed !== signature) {
      console.warn("Webhook signature mismatch — request discarded");
      return res.status(401).json({ error: "Invalid signature" });
    }
  }

  let payload;
  try {
    payload = typeof req.body === "object" ? req.body : JSON.parse(rawBody);
  } catch {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }

  const { event_type, tx_ref, reference, status, amount, currency } = payload;

  console.log("Paychangu webhook received:", { event_type, tx_ref, status, amount, currency });

  if (event_type === "checkout.payment" || event_type === "api.charge.payment") {
    if (status === "success" && tx_ref) {
      const supabaseUrl  = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
      const supabaseKey  = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseKey) {
        try {
          await fetch(`${supabaseUrl}/rest/v1/orders?payment_reference=eq.${encodeURIComponent(tx_ref)}`, {
            method: "PATCH",
            headers: {
              "apikey": supabaseKey,
              "Authorization": `Bearer ${supabaseKey}`,
              "Content-Type": "application/json",
              "Prefer": "return=minimal",
            },
            body: JSON.stringify({ status: "completed" }),
          });
          console.log("Order marked completed for ref:", tx_ref);
        } catch (err) {
          console.error("Failed to update order via webhook:", err.message);
        }
      }
    }
  }

  return res.status(200).json({ received: true });
}
