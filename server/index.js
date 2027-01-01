import "dotenv/config";
import express from "express";
import Stripe from "stripe";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 4242;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// This server-side catalogue is the source of truth for Stripe amounts.
// Never accept prices or totals sent by the browser.
const catalogue = {
  shirt: { name: "Shirt", prices: { wash: 250, iron: 200, washIron: 375, dryClean: 650 } },
  trousers: { name: "Trousers", prices: { wash: 300, iron: 250, washIron: 450, dryClean: 750 } },
  dress: { name: "Dress", prices: { wash: 500, iron: 400, washIron: 750, dryClean: 1000 } },
  jumper: { name: "Jumper", prices: { wash: 400, iron: 300, washIron: 600, dryClean: 850 } },
  coat: { name: "Coat", prices: { wash: 700, iron: 500, washIron: 1000, dryClean: 1400 } },
  bedding: { name: "Bedding set", prices: { wash: 800, iron: 0, washIron: 800, dryClean: 0 } }
};

app.use(express.json());

app.post("/api/create-checkout-session", async (req, res) => {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_SECRET_KEY.startsWith("sk_")) {
    return res.status(503).json({ error: "Online payment is not configured yet. Please contact FreshFold." });
  }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const items = req.body?.items;
  const collection = req.body?.collection;
  if (!collection || typeof collection.address !== "string" || collection.address.trim().length < 5 ||
      typeof collection.postcode !== "string" || collection.postcode.trim().length < 5 ||
      typeof collection.date !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(collection.date) ||
      !["08:00–10:00", "10:00–12:00", "12:00–14:00", "14:00–16:00", "16:00–18:00"].includes(collection.slot)) {
    return res.status(400).json({ error: "Please provide a valid collection address, UK postcode, date and time slot." });
  }
  const requestedDate = new Date(`${collection.date}T00:00:00Z`);
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  if (!Number.isFinite(requestedDate.getTime()) || requestedDate.getTime() <= todayUtc) {
    return res.status(400).json({ error: "Please choose a collection date from tomorrow onwards." });
  }
  if (!Array.isArray(items) || items.length < 1 || items.length > 40) {
    return res.status(400).json({ error: "Please add between 1 and 40 order lines." });
  }

  try {
    const line_items = items.map((line) => {
      const product = catalogue[line.itemId];
      const amount = product?.prices?.[line.service];
      const quantity = Number(line.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 99 || !Number.isInteger(amount) || amount <= 0) {
        throw new Error("One of the selected items is invalid. Please review your basket.");
      }
      return {
        quantity,
        price_data: {
          currency: "gbp",
          unit_amount: amount,
          product_data: { name: `${product.name} — ${line.service === "washIron" ? "Wash & iron" : line.service === "dryClean" ? "Dry clean" : line.service[0].toUpperCase() + line.service.slice(1)}` }
        }
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      success_url: `${CLIENT_URL}/?success=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${CLIENT_URL}/?cancelled=1`,
      billing_address_collection: "auto",
      allow_promotion_codes: false,
      metadata: {
        source: "FreshFold Laundry website",
        collection_address: collection.address.trim().slice(0, 450),
        collection_postcode: collection.postcode.trim().toUpperCase().slice(0, 20),
        collection_date: collection.date,
        collection_slot: collection.slot
      }
    });
    return res.json({ url: session.url });
  } catch (error) {
    return res.status(400).json({ error: error.message || "Unable to create checkout session." });
  }
});

if (process.env.NODE_ENV === "production") {
  const dist = path.resolve(__dirname, "../dist");
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}
app.listen(PORT, () => console.log(`FreshFold server listening on ${PORT}`));
