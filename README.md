# FreshFold Laundry

A responsive React + Vite booking site with an Express server that creates Stripe Checkout Sessions.

## Included
- Individual per-item prices and service choices
- Multiple order lines, quantities, remove-item controls
- Live GBP basket subtotal and total
- Collection address, UK postcode, date and time-slot fields
- Collection details passed into Stripe Checkout Session metadata
- Stripe-hosted Checkout redirect and return/cancel states
- Server-side price catalogue: the browser never supplies trusted prices
- Mobile-friendly layout

## Run locally
1. Install Node.js 20+.
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your Stripe **test** secret key (`sk_test_...`) to `.env`.
5. Run `npm run dev`.
6. Open the Vite URL shown in the terminal (normally http://localhost:5173).

Use Stripe test card `4242 4242 4242 4242`, any future expiry, any CVC, and any valid postcode.

## Before launch
- Replace the sample prices in both `src/main.jsx` and `server/index.js` with FreshFold's approved prices. Keep both catalogues aligned.
- Confirm the service list, collection/delivery charges, tax treatment, service area, turnaround promises, and contact details.
- Set `CLIENT_URL` to your production HTTPS domain.
- Set a live Stripe secret key only in your hosting provider's server-side environment variables. Never put it in frontend code or commit `.env`.
- Deploy the Node server and built frontend together (`npm run build`, then `npm start`).
- Configure Stripe webhooks for `checkout.session.completed` and verify payments server-side before marking orders as fulfilled. The success redirect alone is not proof of payment.
- Add order persistence and a Stripe webhook that verifies `checkout.session.completed` before fulfilment. Collection details are attached to the Stripe Checkout Session metadata in this starter, but are not yet saved to a separate order database.
- The displayed collection slots are examples only: connect a real availability/coverage system and configure service areas before taking bookings.
- Add customer contact details, privacy and terms pages, and operational notifications before accepting real customer orders.

## Pricing
Starter sample prices are in GBP and are for layout/testing only. The server validates every item, service and quantity and calculates Stripe line items from its own catalogue.


## Hosting (Render example)
1. Create a GitHub account and a new **private** repository named `freshfold-laundry`.
2. Upload the contents of this project folder to the repository (do not upload `.env`).
3. Create a Render account at https://render.com and choose **New → Web Service**.
4. Connect GitHub and select the `freshfold-laundry` repository.
5. Set **Runtime** to Node, **Build Command** to `npm install && npm run build`, and **Start Command** to `npm start`.
6. Add environment variables in Render: `NODE_ENV=production`, `STRIPE_SECRET_KEY=sk_test_...` (test key initially), and `CLIENT_URL=https://YOUR-SERVICE.onrender.com` (use your actual Render URL).
7. Deploy. Open the generated `https://...onrender.com` address and test the basket and collection form.
8. In Stripe Dashboard, use test mode and verify a Checkout Session is created. Use test card `4242 4242 4242 4242`, a future expiry, any CVC and valid postcode.
9. Before taking real payments, implement and test a Stripe webhook for `checkout.session.completed`, save orders and collection details in a database, and only fulfil verified paid orders.
10. Add a custom domain in Render if desired, update `CLIENT_URL` to that HTTPS domain, and configure the DNS records Render provides.
11. Once ready, replace the test secret with your live `sk_live_...` key in Render's environment settings. Never place secret keys in frontend code or GitHub.

Render and Stripe dashboard labels can change. See https://render.com/docs/web-services and https://docs.stripe.com/checkout/fulfillment for current official guidance.
