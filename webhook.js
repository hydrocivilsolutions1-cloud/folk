export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secretKey = process.env.PAYCHANGU_SECRET_KEY;
  if (!secretKey) {
    return res.status(500).json({ error: "PAYCHANGU_SECRET_KEY not configured on server" });
  }

  const { tx_ref, amount, currency = "MWK", email, first_name, last_name, callback_url, return_url, title, description } = req.body;

  if (!tx_ref || !amount || !email) {
    return res.status(400).json({ error: "Missing required fields: tx_ref, amount, email" });
  }

  try {
    const response = await fetch("https://api.paychangu.com/payment", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${secretKey}`,
      },
      body: JSON.stringify({
        tx_ref,
        amount: String(amount),
        currency,
        email,
        first_name: first_name || "Customer",
        last_name: last_name || "",
        callback_url,
        return_url,
        customization: {
          title: title || "BookHive",
          description: description || "Book Purchase",
        },
        meta: { uuid: tx_ref, response: "BookHive" },
      }),
    });

    const data = await response.json();

    if (!response.ok || data.status !== "success") {
      return res.status(400).json({ error: data.message || "Payment creation failed", raw: data });
    }

    return res.status(200).json({
      status: "success",
      checkout_url: data.data?.checkout_url,
      tx_ref: data.data?.tx_ref || tx_ref,
    });
  } catch (err) {
    return res.status(500).json({ error: "Failed to reach payment gateway", details: err.message });
  }
}
