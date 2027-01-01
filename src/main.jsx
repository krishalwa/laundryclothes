import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const catalog = [
  { id: "shirt", name: "Shirt", detail: "Everyday shirts & blouses", icon: "♧", prices: { wash: 2.5, iron: 2.0, washIron: 3.75, dryClean: 6.5 } },
  { id: "trousers", name: "Trousers", detail: "Trousers, chinos & jeans", icon: "♜", prices: { wash: 3.0, iron: 2.5, washIron: 4.5, dryClean: 7.5 } },
  { id: "dress", name: "Dress", detail: "Dresses & occasion wear", icon: "♧", prices: { wash: 5.0, iron: 4.0, washIron: 7.5, dryClean: 10.0 } },
  { id: "jumper", name: "Jumper", detail: "Knitwear & jumpers", icon: "◇", prices: { wash: 4.0, iron: 3.0, washIron: 6.0, dryClean: 8.5 } },
  { id: "coat", name: "Coat", detail: "Coats & jackets", icon: "♧", prices: { wash: 7.0, iron: 5.0, washIron: 10.0, dryClean: 14.0 } },
  { id: "bedding", name: "Bedding set", detail: "Single or double set", icon: "▱", prices: { wash: 8.0, iron: 0, washIron: 8.0, dryClean: 0 } },
];
const services = [
  { id: "wash", label: "Wash", note: "Freshly washed" },
  { id: "iron", label: "Iron", note: "Pressed & neat" },
  { id: "washIron", label: "Wash & iron", note: "The full refresh" },
  { id: "dryClean", label: "Dry clean", note: "Specialist care" },
];
const money = n => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

function App() {
  const [cart, setCart] = useState([]);
  const [item, setItem] = useState("shirt");
  const [service, setService] = useState("iron");
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mobileSummary, setMobileSummary] = useState(false);
  const [collection, setCollection] = useState({ address: "", postcode: "", date: "", slot: "08:00–10:00" });

  const chosen = catalog.find(x => x.id === item);
  const unitPrice = chosen.prices[service];
  const canAdd = unitPrice > 0 && Number.isInteger(Number(qty)) && Number(qty) > 0 && Number(qty) <= 99;
  const total = useMemo(() => cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0), [cart]);
  const pieces = cart.reduce((sum, line) => sum + line.quantity, 0);

  function addItem(e) {
    e.preventDefault();
    if (!canAdd) return;
    const entry = { key: `${item}-${service}-${Date.now()}`, itemId: item, itemName: chosen.name, service, serviceName: services.find(s => s.id === service).label, unitPrice, quantity: Number(qty) };
    setCart(prev => [...prev, entry]);
    setQty(1);
    setError("");
  }
  function removeItem(key) { setCart(prev => prev.filter(line => line.key !== key)); }

  async function checkout() {
    if (!cart.length || busy) return;
    if (!collection.address.trim() || !collection.postcode.trim() || !collection.date || !collection.slot) {
      setError("Please complete your collection address, postcode, date and time slot.");
      document.querySelector(".collection-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/create-checkout-session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map(({ itemId, service, quantity }) => ({ itemId, service, quantity })),
          collection
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We couldn't start checkout. Please try again.");
      window.location.assign(data.url);
    } catch (err) { setError(err.message); setBusy(false); }
  }

  const params = new URLSearchParams(window.location.search);
  const paid = params.get("success") === "1";
  const cancelled = params.get("cancelled") === "1";

  if (paid) return <main className="result"><div className="result-mark">✓</div><p className="eyebrow">PAYMENT COMPLETE</p><h1>That’s a fresh start.</h1><p>Thank you for booking with FreshFold. Your payment was completed. We’ll be in touch with the next steps.</p><a className="primary link-button" href="/">Back to FreshFold</a></main>;

  return <div className="site-shell">
    <header className="nav wrap">
      <a className="brand" href="#"><span className="brand-mark">f</span><span>freshfold<span className="brand-light"> laundry</span></span></a>
      <nav><a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="#booking" className="nav-cta">Book a collection <span>↗</span></a></nav>
    </header>

    <main>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="spark">✳</span> A LITTLE LESS LAUNDRY, A LOT MORE LIFE</div>
          <h1>Fresh clothes.<br/><em>Clear mind.</em></h1>
          <p className="hero-lede">Laundry day, handled. Choose the care your clothes need, see your price as you go, and get back to the good stuff.</p>
          <a className="primary" href="#booking">Build your laundry order <span>↘</span></a>
          <div className="trust"><span>✦</span> Thoughtful care, transparent prices</div>
        </div>
        <div className="hero-art" aria-label="Freshly folded laundry illustration">
          <div className="sun"></div><div className="plant">✳</div>
          <div className="fold fold-back"></div><div className="fold fold-mid"></div><div className="fold fold-front"></div>
          <div className="art-note"><span>✧</span><div><b>Fresh feels good.</b><small>Every single time.</small></div></div>
        </div>
      </section>

      <section className="promise wrap" id="how">
        <div><span className="promise-icon">01</span><b>Choose your care</b><small>Pick each item and the service it needs.</small></div>
        <div><span className="promise-icon">02</span><b>See your total</b><small>Every item is priced clearly, as you build.</small></div>
        <div><span className="promise-icon">03</span><b>Pay securely</b><small>Checkout safely with Stripe.</small></div>
      </section>

      <section className="booking-section" id="booking">
        <div className="wrap">
          <div className="section-heading"><div><p className="eyebrow">YOUR FRESHFOLD ORDER</p><h2>Let’s get that sorted.</h2></div><p>Build your order, one item at a time.<br/>No surprises at checkout.</p></div>
          {cancelled && <div className="notice">Checkout was cancelled. Your order is still here whenever you’re ready.</div>}
          <div className="booking-grid">
            <div className="builder card">
              <div className="step-title"><span>1</span><div><h3>Choose an item</h3><p>What needs a little care?</p></div></div>
              <div className="item-grid">
                {catalog.map(x => <button key={x.id} className={`item-option ${item === x.id ? "selected" : ""}`} onClick={() => {setItem(x.id); const first = services.find(s => x.prices[s.id] > 0); if(first) setService(first.id);}} type="button">
                  <span className="item-symbol">{x.icon}</span><b>{x.name}</b><small>{x.detail}</small><span className="radio-dot">{item === x.id ? "✓" : ""}</span>
                </button>)}
              </div>
              <div className="step-title second"><span>2</span><div><h3>Choose a service</h3><p>Give it exactly the care it needs.</p></div></div>
              <div className="service-list">
                {services.map(s => <button key={s.id} type="button" disabled={!chosen.prices[s.id]} onClick={() => setService(s.id)} className={`service-option ${service === s.id ? "selected" : ""}`}>
                  <span className="service-radio">{service === s.id ? "●" : "○"}</span><span className="service-text"><b>{s.label}</b><small>{s.note}</small></span><strong>{chosen.prices[s.id] ? money(chosen.prices[s.id]) : "—"}</strong>
                </button>)}
              </div>
              <form onSubmit={addItem} className="add-row">
                <label htmlFor="quantity">Quantity</label><div className="quantity"><button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, Number(qty)-1))}>−</button><input id="quantity" type="number" min="1" max="99" value={qty} onChange={e => setQty(e.target.value)}/><button type="button" aria-label="Increase quantity" onClick={() => setQty(Math.min(99, Number(qty)+1))}>+</button></div>
                <div className="unit-preview"><small>Price per item</small><b>{money(unitPrice)}</b></div>
                <button className="add-button" type="submit" disabled={!canAdd}>Add item <span>＋</span></button>
              </form>
            </div>

            <section className="collection-card card">
              <div className="step-title"><span>3</span><div><h3>Collection details</h3><p>Where and when should we collect?</p></div></div>
              <div className="collection-fields">
                <label className="field-label" htmlFor="collection-address">Collection address</label>
                <input id="collection-address" autoComplete="street-address" placeholder="House number and street" value={collection.address} onChange={e => setCollection({ ...collection, address: e.target.value })} />
                <label className="field-label" htmlFor="collection-postcode">Postcode</label>
                <input id="collection-postcode" autoComplete="postal-code" placeholder="e.g. CM1 1AA" value={collection.postcode} onChange={e => setCollection({ ...collection, postcode: e.target.value.toUpperCase() })} />
                <div className="date-slot-grid">
                  <div><label className="field-label" htmlFor="collection-date">Collection date</label><input id="collection-date" type="date" min={new Date(Date.now() + 86400000).toISOString().slice(0,10)} value={collection.date} onChange={e => setCollection({ ...collection, date: e.target.value })} /></div>
                  <div><label className="field-label" htmlFor="collection-slot">Time slot</label><select id="collection-slot" value={collection.slot} onChange={e => setCollection({ ...collection, slot: e.target.value })}><option>08:00–10:00</option><option>10:00–12:00</option><option>12:00–14:00</option><option>14:00–16:00</option><option>16:00–18:00</option></select></div>
                </div>
                <p className="collection-hint">Sample collection slots — confirm your actual service area and availability before launch.</p>
              </div>
            </section>
            <aside className="summary card">
              <div className="summary-head"><div><p className="eyebrow">YOUR BASKET</p><h3>Order summary</h3></div><span className="count">{pieces} {pieces === 1 ? "item" : "items"}</span></div>
              {cart.length === 0 ? <div className="empty"><div className="empty-icon">▱</div><b>Your basket is fresh and empty.</b><p>Add your first item to see your order total here.</p></div> :
                <div className="cart-lines">{cart.map(line => <div className="cart-line" key={line.key}><div className="line-main"><b>{line.quantity} × {line.itemName}</b><small>{line.serviceName} · {money(line.unitPrice)} each</small><button onClick={() => removeItem(line.key)} className="remove" type="button">Remove</button></div><strong>{money(line.quantity * line.unitPrice)}</strong></div>)}</div>}
              <div className="summary-bottom"><div className="subtotal"><span>Subtotal</span><b>{money(total)}</b></div><div className="subtotal"><span>Collection / delivery</span><span className="included">Calculated separately</span></div><div className="total-row"><span>Total due</span><strong>{money(total)}</strong></div>
                <button className="pay-button" onClick={checkout} disabled={!cart.length || busy}>{busy ? "Connecting to Stripe…" : <>Pay now <span>→</span></>}</button>
                <div className="secure"><span>♙</span> Secure payment powered by Stripe</div>
                {error && <p className="error" role="alert">{error}</p>}
              </div>
            </aside>
          </div>
          <p className="pricing-foot" id="pricing">Prices shown in GBP. These are editable starter prices — confirm your final service menu before going live.</p>
        </div>
      </section>
    </main>
    <footer className="footer"><div className="wrap footer-inner"><a className="brand" href="#"><span className="brand-mark">f</span><span>freshfold<span className="brand-light"> laundry</span></span></a><span>Fresh clothes. More free time.</span><span>© {new Date().getFullYear()} FreshFold Laundry</span></div></footer>
    <button className="mobile-basket" onClick={() => document.querySelector(".summary").scrollIntoView({behavior:"smooth"})}>View basket · {money(total)}</button>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
