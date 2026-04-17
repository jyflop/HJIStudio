import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Payfast constants
const PAYFAST_URL = process.env.NODE_ENV === "production" 
  ? "https://www.payfast.co.za/eng/process" 
  : "https://sandbox.payfast.co.za/eng/process";

function generatePayfastSignature(data: Record<string, string>, passphrase?: string) {
  // Construct the query string
  let queryString = Object.keys(data)
    .filter(key => data[key] !== "")
    .map(key => `${key}=${encodeURIComponent(data[key].trim()).replace(/%20/g, "+")}`)
    .join("&");

  if (passphrase) {
    queryString += `&passphrase=${encodeURIComponent(passphrase.trim()).replace(/%20/g, "+")}`;
  }

  return crypto.createHash("md5").update(queryString).digest("hex");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Payfast Checkout Session API
  app.post("/api/create-checkout-session", async (req, res) => {
    try {
      const { itemId, title, amount } = req.body;
      
      const merchantId = process.env.PAYFAST_MERCHANT_ID || "";
      const merchantKey = process.env.PAYFAST_MERCHANT_KEY || "";
      const passphrase = process.env.PAYFAST_PASSPHRASE || "";
      const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;

      // Payfast basic parameters
      const payfastData: Record<string, string> = {
        merchant_id: merchantId,
        merchant_key: merchantKey,
        return_url: `${appUrl}/?payment_status=success&item_id=${itemId}`,
        cancel_url: `${appUrl}/?payment_status=cancel`,
        notify_url: `${appUrl}/api/payfast-notify`,
        name_first: "Customer",
        name_last: "User",
        email_address: "customer@example.com",
        m_payment_id: itemId,
        amount: amount.toFixed(2),
        item_name: title,
      };

      const signature = generatePayfastSignature(payfastData, passphrase);
      payfastData["signature"] = signature;

      // Construct the redirect URL with all parameters
      const params = new URLSearchParams(payfastData).toString();
      const redirectUrl = `${PAYFAST_URL}?${params}`;

      res.json({ url: redirectUrl });
    } catch (error: any) {
      console.error("Payfast Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // ITN (Instant Transaction Notification) placeholder
  app.post("/api/payfast-notify", (req, res) => {
    console.log("Payfast IPN received:", req.body);
    // In a production app, you would verify the signature and update the order status here
    res.status(200).send("OK");
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
