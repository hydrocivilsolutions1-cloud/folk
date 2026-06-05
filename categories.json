export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { ref } = req.query;
  if (!ref) {
    return res.status(400).json({ error: "Missing transaction reference (ref)" });
  }

  const secretKey = process.env.PAYCHANGU_SECRET_KEY;
  if (!secretKey) {
    return res.status(500).json({ error: "Payment gateway not configured" });
  }

  try {
    const response = await fetch(`https://api.paychangu.com/verify-payment/${encodeURIComponent(ref)}`, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "Authorization": `Bearer ${secretKey}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        verified: false,
        error: data.message || "Verification failed",
      });
    }

    const txStatus  = data?.data?.status;
    const txRef     = data?.data?.tx_ref;
    const txAmount  = data?.data?.amount;
    const txCurrency = data?.data?.currency;

    return res.status(200).json({
      verified: txStatus === "success",
      status:   txStatus,
      tx_ref:   txRef,
      amount:   txAmount,
      currency: txCurrency,
      raw:      data,
    });
  } catch (err) {
    console.error("verify-payment error:", err);
    return res.status(500).json({ error: "Failed to reach payment gateway", details: err.message });
  }
}
