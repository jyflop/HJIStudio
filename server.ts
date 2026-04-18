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
function getPayfastUrl(merchantId: string) {
  // If the merchant ID starts with 100, it is a Sandbox ID
  if (merchantId.startsWith("100") || process.env.NODE_ENV !== "production") {
    return "https://sandbox.payfast.co.za/eng/process";
  }
  return "https://www.payfast.co.za/eng/process";
}

function generatePayfastSignature(data: Record<string, string>, passphrase?: string) {
  // Payfast requires parameters to be in this EXACT order
  const keys = [
    "merchant_id",
    "merchant_key",
    "return_url",
    "cancel_url",
    "notify_url",
    "name_first",
    "name_last",
    "email_address",
    "m_payment_id",
    "amount",
    "item_name",
    "item_description",
  ];

  let queryString = "";
  
  keys.forEach(key => {
    if (data[key] !== undefined && data[key] !== "") {
      queryString += `${key}=${encodeURIComponent(data[key].trim()).replace(/%20/g, "+")}&`;
    }
  });

  // Remove trailing ampersand
  queryString = queryString.slice(0, -1);

  // Append passphrase IF it was provided and is not empty
  if (passphrase && passphrase.trim() !== "") {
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
      
      const merchantId = process.env.PAYFAST_MERCHANT_ID;
      const merchantKey = process.env.PAYFAST_MERCHANT_KEY;
      const passphrase = process.env.PAYFAST_PASSPHRASE;
      
      // Get the APP_URL and normalize it (remove trailing slash if present)
      let appUrl = (process.env.APP_URL || `http://localhost:${PORT}`).replace(/\/$/, "");

      if (!merchantId || !merchantKey) {
        return res.status(400).json({ 
          error: "PAYFAST_MERCHANT_ID and PAYFAST_MERCHANT_KEY not found. Please add them to the Secrets panel." 
        });
      }

      // Payfast basic parameters in a stable object
      const payfastData: Record<string, string> = {
        merchant_id: merchantId,
        merchant_key: merchantKey,
        return_url: `${appUrl}/?payment_status=success&item_id=${itemId}`,
        cancel_url: `${appUrl}/?payment_status=cancel`,
        notify_url: `${appUrl}/api/payfast-notify`,
        m_payment_id: itemId,
        amount: Number(amount).toFixed(2),
        item_name: title,
      };

      const signature = generatePayfastSignature(payfastData, passphrase);
      const baseUrl = getPayfastUrl(merchantId);
      
      // Construct the redirect URL with the signature
      const params = new URLSearchParams(payfastData);
      params.append("signature", signature);
      
      const redirectUrl = `${baseUrl}?${params.toString()}`;

      res.json({ url: redirectUrl });
    } catch (error: any) {
      console.error("Payfast Error:", error);
      res.status(500).json({ error: error.message || "Internal server error during session creation" });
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
