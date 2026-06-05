import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const DIST = path.join(__dirname, "dist/public");

app.use(express.json());

// ── POST /api/create-payment ──────────────────────────────────────────────────
app.post("/api/create-payment", async (req, res) => {
  const secretKey = process.env.PAYCHANGU_SECRET_KEY;
  if (!secretKey) return res.status(500).json({ error: "PAYCHANGU_SECRET_KEY not configured" });

  const { tx_ref, amount, currency = "MWK", email, first_name, last_name,
          callback_url, return_url, title, description } = req.body;

  if (!tx_ref || !amount || !email)
    return res.status(400).json({ error: "Missing required fields: tx_ref, amount, email" });

  try {
    const r = await fetch("https://api.paychangu.com/payment", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${secretKey}`,
      },
      body: JSON.stringify({
        tx_ref, amount: String(amount), currency,
        email, first_name: first_name || "Customer", last_name: last_name || "",
        callback_url, return_url,
        customization: { title: title || "BookHive", description: description || "Book Purchase" },
        meta: { uuid: tx_ref, response: "BookHive" },
      }),
    });
    const data = await r.json();
    if (!r.ok || data.status !== "success")
      return res.status(400).json({ error: data.message || "Payment creation failed" });
    return res.json({ status: "success", checkout_url: data.data?.checkout_url, tx_ref: data.data?.tx_ref || tx_ref });
  } catch (err) {
    return res.status(500).json({ error: "Gateway error", details: err.message });
  }
});

// ── GET /api/verify-payment ───────────────────────────────────────────────────
app.get("/api/verify-payment", async (req, res) => {
  const secretKey = process.env.PAYCHANGU_SECRET_KEY;
  if (!secretKey) return res.status(500).json({ error: "PAYCHANGU_SECRET_KEY not configured" });

  const { ref } = req.query;
  if (!ref) return res.status(400).json({ error: "Missing ref" });

  try {
    const r = await fetch(`https://api.paychangu.com/verify-payment/${encodeURIComponent(ref)}`, {
      headers: { "Accept": "application/json", "Authorization": `Bearer ${secretKey}` },
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ verified: false, error: data.message });
    return res.json({
      verified: data?.data?.status === "success",
      status: data?.data?.status,
      tx_ref: data?.data?.tx_ref,
      amount: data?.data?.amount,
      currency: data?.data?.currency,
    });
  } catch (err) {
    return res.status(500).json({ error: "Gateway error", details: err.message });
  }
});

// ── POST /api/webhook ─────────────────────────────────────────────────────────
app.post("/api/webhook", async (req, res) => {
  const webhookSecret = process.env.PAYCHANGU_WEBHOOK_SECRET;
  if (webhookSecret) {
    const sig = req.headers["x-paychangu-signature"] || req.headers["x-signature"] || "";
    const expected = crypto.createHmac("sha256", webhookSecret)
      .update(JSON.stringify(req.body)).digest("hex");
    if (sig !== expected) return res.status(401).json({ error: "Invalid signature" });
  }

  const { event, data } = req.body;
  if (event === "charge.success" && data?.tx_ref) {
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY);
      await supabase.from("orders").update({ status: "confirmed", payment_status: "paid" })
        .eq("payment_reference", data.tx_ref);
    } catch (err) {
      console.error("Webhook DB error:", err.message);
    }
  }
  return res.json({ received: true });
});

// ── Serve static files ────────────────────────────────────────────────────────
app.use(express.static(DIST));
app.get("*", (req, res) => {
  res.sendFile(path.join(DIST, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`BookHive running on port ${PORT}`);
});
