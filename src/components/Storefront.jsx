import React, { useState, useEffect, useMemo, useRef } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, demoMode } from "../firebase.js";
import { A, Em, Pic, money, onSale, soldOut, pct, waLink } from "../lib/helpers.jsx";

/* ---------------- STOREFRONT ---------------- */

export const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const plain = (value) => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const perfumeName = (p) => plain(p?.name) === "vantage" ? "Vantagé" : plain(p?.name) === "venora" ? "Vénora" : p?.name || "";
const perfumeCategory = (p) => plain(p?.name) === "vantage" ? "For him" : plain(p?.name) === "venora" ? "For her" : plain(p?.name) === "19th" ? "Oud" : ({ mens: "For him", womens: "For her" }[plain(p?.category)] || p?.category || "Fragrance");
const brandName = (s) => s.brand.name === "MUAVER" ? "MUAVÉR" : s.brand.name;
const productLine = (p) => p.description || (plain(p.name) === "vantage" ? "For him. With distinction." : plain(p.name) === "venora" ? "Fruity whispers. Floral elegance. A hint of vanilla." : plain(p.name) === "19th" ? "A timeless oud. A lasting presence." : [p.top, p.heart, p.base].filter(Boolean).join(" · "));
export const filterFromHash = (h, s) => {
  if (h === "sale") return "Sale";
  if (h === "limited") return "Limited";
  if (h.indexOf("cat-") === 0) return s.categories.find((c) => "cat-" + slug(c) === h) || "All";
  return "All";
};
export const priceOf = (p) => (onSale(p) ? p.salePrice : p.price);
export const priceLabel = (p, s) => p.price ? money(priceOf(p), s.currency) : (s.currency || "PKR") + " [price]";

export function Announce({ a, onClose }) {
  if (!a.enabled || !a.text) return null;
  return (
    <div className="sf-announce" role="region" aria-label="Announcement">
      <div className="sf-wrap">
        <span>{a.text}</span>
        {a.linkText && <A href={a.link || "#collection"}>{a.linkText}</A>}
        <button onClick={onClose} aria-label="Dismiss announcement">×</button>
      </div>
    </div>
  );
}

export function Logo({ s }) {
  return (
    <A className="sf-logo" href="#" aria-label={brandName(s)}>
      {s.brand.logo && <img src={s.brand.logo} alt="" />}
      <span className="sf-brand-name">{brandName(s)}</span>
    </A>
  );
}

export function Header({ s, count, openCart, openSearch, openMenu }) {
  return (
    <header className="sf-head">
      <div className="sf-wrap sf-hrow">
        <Logo s={s} />
        <nav className="sf-nav" aria-label="Main">
          <A href="#collection">Shop</A>
          <A href="#cat-for-him">For Him</A>
          <A href="#cat-for-her">For Her</A>
          <A href="#story">Story</A>
        </nav>
        <button className="sf-link sf-burger" onClick={openMenu} aria-label="Open menu"><span aria-hidden="true">☰</span></button>
        <div className="sf-right">
          <button className="sf-icon" onClick={openSearch} aria-label="Search perfumes"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg></button>
          <button className="sf-bag" onClick={openCart}>Bag <span>({count})</span></button>
        </div>
      </div>
    </header>
  );
}

export function MenuSheet({ s, onClose }) {
  return (
    <div className="sf-sheet" role="dialog" aria-label="Menu">
      <div className="sf-sheet-top"><Logo s={s} /><button className="sf-link" onClick={onClose}>Close</button></div>
      <nav onClick={onClose}>
        <A href="#collection">Shop all</A>
        <A href="#cat-for-him">For him</A>
        <A href="#cat-for-her">For her</A>
        <A href="#cat-oud">Oud</A>
        {s.categories.map((c) => <A key={c} href={"#cat-" + slug(c)}>{c}</A>)}
        <A href="#sale">Sale</A>
        <A href="#limited">Limited edition</A>
        <A href="#story">Our story</A>
        <A href="#contact">Contact</A>
      </nav>
    </div>
  );
}

export function Search({ s, onClose }) {
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    ref.current && ref.current.focus();
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);
  const t = q.trim().toLowerCase();
  const res = t ? s.products.filter((p) => plain([p.name, p.category, p.top, p.heart, p.base].join(" ")).includes(plain(t))) : [];
  return (
    <div className="sf-overlay" onClick={onClose}>
      <div className="sf-search" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search">
        <div className="sf-wrap">
          <div className="sf-search-row">
            <input id="sf-q" ref={ref} placeholder="Search perfumes, notes, categories" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="sf-link" onClick={onClose}>Close</button>
          </div>
          {t && !res.length && <p className="sf-muted" style={{ padding: "20px 0" }}>No results for “{q}”.</p>}
          <div className="sf-results" onClick={onClose}>
            {res.map((p) => (
              <A key={p.id} href={"#product-" + p.id} className="sf-res">
                <div className="sf-thumb"><Pic src={p.image} label={perfumeName(p) + " perfume"} /></div>
                <div><div className="sf-rname">{perfumeName(p)}</div><div className="sf-muted">{perfumeCategory(p)} · {priceLabel(p, s)}</div></div>
              </A>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function bannerHref(b, s) {
  if (b.link === "whatsapp") return waLink(s.contact.whatsapp, "Hello " + brandName(s) + ", I would like to place an order.");
  return b.link || "#collection";
}

export function PromoBanners({ s }) {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const list = s.banners || [];
  const go = (n) => {
    const el = ref.current;
    if (!el || !list.length) return;
    const k = (n + list.length) % list.length;
    el.scrollTo({ left: k * el.clientWidth, behavior: "smooth" });
  };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const f = () => setI(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", f, { passive: true });
    return () => el.removeEventListener("scroll", f);
  }, [list.length]);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!s.slider.autoplay || hold || reduce || list.length < 2) return;
    const t = setInterval(() => go(i + 1), Math.max(2, s.slider.seconds || 5) * 1000);
    return () => clearInterval(t);
  }, [i, hold, list.length, s.slider.autoplay, s.slider.seconds]);
  if (!list.length) return null;
  return (
    <section className="sf-hero" aria-roledescription="carousel" aria-label="Featured"
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="sf-slides" ref={ref}>
        {list.map((b, n) => {
          const desktopImage = b.desktopImage || b.image || "";
          const mobileImage = b.mobileImage || desktopImage;
          return (
          <div className="sf-slide" key={b.id} aria-label={(n + 1) + " of " + list.length}>
            {desktopImage || mobileImage ? (
              <>
                {desktopImage && <img className="sf-bg sf-bg-desktop" src={desktopImage} alt="" />}
                {mobileImage && <img className="sf-bg sf-bg-mobile" src={mobileImage} alt="" />}
              </>
            ) : <div className="sf-bgmono" aria-hidden="true">M</div>}
            <div className="sf-shade" />
            <div className="sf-wrap sf-slide-in">
              <div className="sf-copy">
                <div className="sf-eyebrow">{b.eyebrow}</div>
                {n === 0 ? <h1><Em text={b.title} /></h1> : <h2><Em text={b.title} /></h2>}
                <p>{b.subtitle}</p>
                {b.cta && <A className="sf-btn light" href={bannerHref(b, s)} target={b.link === "whatsapp" || /^https?:/.test(b.link || "") ? "_blank" : undefined} rel="noopener">{b.cta}</A>}
              </div>
            </div>
          </div>
          );
        })}
      </div>
      {list.length > 1 && (
        <div className="sf-ctl">
          <div className="sf-dots">{list.map((b, n) => <button key={b.id} className={n === i ? "on" : ""} onClick={() => go(n)} aria-label={"Go to banner " + (n + 1)} />)}</div>
          <div className="sf-arrows">
            <button onClick={() => go(i - 1)} aria-label="Previous banner">←</button>
            <button onClick={() => go(i + 1)} aria-label="Next banner">→</button>
          </div>
        </div>
      )}
    </section>
  );
}

export function Banners({ s }) {
  const products = (s.products || []).slice().sort((a, b) => {
    const rank = (p) => /vantag/i.test(p.name) ? 0 : /venora/i.test(p.name) ? 1 : /19th/i.test(p.name) ? 2 : 3;
    return rank(a) - rank(b);
  }).slice(0, 3);
  const [activeId, setActiveId] = useState(products[0]?.id || "");
  const [hold, setHold] = useState(false);
  const active = products.find((p) => p.id === activeId) || products[0];
  useEffect(() => { if (!products.some((p) => p.id === activeId)) setActiveId(products[0]?.id || ""); }, [products, activeId]);
  useEffect(() => {
    if (!s.slider?.autoplay || hold || products.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActiveId((id) => {
      const current = products.findIndex((p) => p.id === id);
      return products[(current + 1) % products.length].id;
    }), Math.max(2, s.slider.seconds || 5) * 1000);
    return () => clearInterval(timer);
  }, [activeId, hold, products, s.slider?.autoplay, s.slider?.seconds]);
  const position = (p) => /vantag/i.test(p.name) ? "62% 50%" : /venora/i.test(p.name) ? "50% 55%" : "50% 50%";
  const tagline = (p) => productLine(p) || "Crafted for distinction.";
  if (!active) return <section className="sf-hero sf-hero-empty"><div className="sf-wrap"><span className="sf-eyebrow">MUAVÉR · Crafted For Distinction</span><h1>Discover your signature.</h1><A className="sf-btn light" href="#collection">Explore the collection</A></div></section>;
  const msg = "Hello " + brandName(s) + ", I would like to order " + perfumeName(active) + ".";
  return (
    <section className="sf-hero" aria-roledescription="carousel" aria-label="Featured perfumes" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); }}>
      {active.image ? <img className="sf-hero-bg" src={active.image} alt={perfumeName(active) + " perfume bottle"} style={{ objectPosition: position(active) }} fetchPriority="high" /> : <div className="sf-hero-placeholder" aria-hidden="true">M</div>}
      <div className="sf-shade" />
      <div className="sf-wrap sf-slide-in">
        <div className="sf-copy">
          <div className="sf-hero-badges"><span className="gold">{active.limited ? "Limited edition" : active.isNew ? "New" : "Signature scent"}</span><span>{perfumeCategory(active)}</span></div>
          <h1>{perfumeName(active)}</h1><p>{tagline(active)}</p>
          <div className="sf-hero-actions"><A className="sf-btn light" href={"#product-" + active.id}>Shop {perfumeName(active)}</A><A className="sf-btn glass" href={waLink(s.contact.whatsapp, msg)} target="_blank" rel="noopener">Order on WhatsApp</A></div>
        </div>
        <aside className="sf-collection-panel" aria-label="The collection"><div className="sf-panel-title">The collection</div>
          {products.map((p) => <button key={p.id} className={p.id === active.id ? "sf-feature on" : "sf-feature"} onClick={() => setActiveId(p.id)} aria-pressed={p.id === active.id}>
            <span className="sf-feature-thumb">{p.image ? <img src={p.image} alt={perfumeName(p) + " bottle"} loading="lazy" style={{ objectPosition: position(p) }} /> : <span aria-hidden="true">M</span>}</span>
            <span className="sf-feature-name"><b>{perfumeName(p)}</b><small>{perfumeCategory(p)}</small></span><span className="sf-feature-arrow" aria-hidden="true">↗</span>
          </button>)}
        </aside>
      </div>
    </section>
  );
}

export function Categories({ s }) {
  const items = (s.perks || []).length ? s.perks.map((k) => k.t || k.d).filter(Boolean) : ["Gift-ready packaging", "Order on WhatsApp", "Limited batches", "Crafted For Distinction"];
  return (
    <section className="sf-perk-strip" aria-label="MUAVÉR promises">
      <div className="sf-wrap">{items.map((label, i) => <span className="sf-perk-pill" key={i}><i aria-hidden="true">✦</i>{label}</span>)}</div>
    </section>
  );
}

export function Tile({ p, s, add, wish, toggleWish }) {
  const out = soldOut(p);
  const notes = productLine(p);
  const objectPosition = /vantag/i.test(p.name) ? "62% 50%" : /venora/i.test(p.name) ? "50% 55%" : "50% 50%";
  return (
    <article className="sf-card">
      <div className="sf-img" data-product={slug(p.name)}>
        <A href={"#product-" + p.id} aria-label={perfumeName(p)}><Pic src={p.image} label={perfumeName(p) + " perfume"} style={{ objectPosition }} /></A>
        <div className="sf-badges">
          {/venora/i.test(p.name) && <span>For her</span>}
          {/vantag/i.test(p.name) && <span>For him</span>}
          {(/19th/i.test(p.name) || p.limited) && <span className="limited">Limited edition</span>}
          {onSale(p) && <span className="sale">Sale −{pct(p)}%</span>}
          {p.isNew && !p.limited && <span>New</span>}
          {out && <span className="out">Sold out</span>}
        </div>
        <button className={"sf-heart" + (wish ? " on" : "")} onClick={() => toggleWish(p.id)} aria-pressed={wish} aria-label={wish ? "Remove from wishlist" : "Add to wishlist"}>{wish ? "♥" : "♡"}</button>
      </div>
      <div className="sf-cinfo">
        <A className="sf-card-title" href={"#product-" + p.id}><span className="sf-cname">{perfumeName(p)}</span><span className="sf-cprice"><b>{p.price ? money(priceOf(p), s.currency) : "PKR [price]"}</b>{onSale(p) && <s>{money(p.price, s.currency)}</s>}</span></A>
        {notes && <p className="sf-card-notes">{notes}</p>}
        <button className="sf-add" disabled={out} onClick={() => add(p)}>{out ? "Sold out" : "Add to bag"}</button>
      </div>
    </article>
  );
}

export function Collection({ s, hash, add, wishes, toggleWish }) {
  const initial = filterFromHash(hash, s);
  const [f, setF] = useState(initial);
  useEffect(() => setF(filterFromHash(hash, s)), [hash, s]);
  const filters = ["All", "For him", "For her", "Oud"];
  const matches = (p) => {
    const category = String(p.category || "").toLowerCase();
    if (f === "For him") return category.includes("him") || /vantag/i.test(p.name);
    if (f === "For her") return category.includes("her") || /venora/i.test(p.name);
    if (f === "Oud") return category.includes("oud") || /19th/i.test(p.name) || p.limited;
    if (f === "Sale") return onSale(p);
    if (f === "Limited") return p.limited;
    return true;
  };
  const list = s.products.filter(matches);
  return (
    <section className="sf-wrap sf-block" id="collection">
      <div className="sf-head2 row">
        <div><div className="sf-eyebrow">Shop</div><h2>Find your signature</h2></div>
        <div className="sf-tabs" role="group" aria-label="Filter perfumes">
          {filters.map((x) => <button type="button" key={x} onClick={() => setF(x)} className={f === x ? "on" : ""} aria-pressed={f === x}>{x}</button>)}
        </div>
      </div>
      {list.length ? <div className="sf-grid">{list.map((p) => <Tile key={p.id} p={p} s={s} add={add} wish={wishes.includes(p.id)} toggleWish={toggleWish} />)}</div> : <div className="sf-empty">No fragrances here yet.</div>}
    </section>
  );
}

export function ProductPage({ id, s, add, wishes, toggleWish }) {
  const p = s.products.find((x) => x.id === id);
  if (!p) return <div className="sf-wrap sf-block"><h2>This fragrance was not found.</h2><p className="sf-muted" style={{ margin: "12px 0 20px" }}>It may have been removed.</p><A className="sf-btn" href="#collection">Back to the collection</A></div>;
  const out = soldOut(p);
  const msg = "Hello " + brandName(s) + ", I would like to order " + perfumeName(p) + " (" + p.size + ") for " + priceLabel(p, s) + ".";
  const more = s.products.filter((x) => x.id !== p.id).slice(0, 4);
  return (
    <>
      <div className="sf-wrap sf-crumbs"><A href="#">Home</A><span>/</span><A href="#collection">Perfumes</A><span>/</span><span>{perfumeName(p)}</span></div>
      <section className="sf-wrap sf-pdp">
        <div className="sf-gallery">
          <div className="sf-img big"><Pic src={p.image} label={perfumeName(p) + " perfume bottle"} />
            <div className="sf-badges">{onSale(p) && <span className="sale">Sale −{pct(p)}%</span>}{p.limited && <span className="limited">Limited edition</span>}{p.isNew && <span>New</span>}</div>
          </div>
        </div>
        <div className="sf-buy">
          <div className="sf-ccat">{perfumeCategory(p)}</div>
          <h1>{perfumeName(p)}</h1>
          <div className="sf-cprice big"><b>{priceLabel(p, s)}</b>{onSale(p) && <s>{money(p.price, s.currency)}</s>}</div>
          <p className="sf-lead">{p.description}</p>
          <div className="sf-size"><span>Size</span><b>{p.size}</b></div>
          {p.limited && !out && p.stock <= 10 && <div className="sf-low">Only {p.stock} left in this batch</div>}
          <div className="sf-buttons">
            <button className="sf-btn" disabled={out} onClick={() => add(p)}>{out ? "Sold out" : "Add to bag"}</button>
            {!out && <A className="sf-btn ghost" href={waLink(s.contact.whatsapp, msg)} target="_blank" rel="noopener">Order on WhatsApp</A>}
            <button className={"sf-btn ghost wish" + (wishes.includes(p.id) ? " on" : "")} onClick={() => toggleWish(p.id)} aria-pressed={wishes.includes(p.id)}>{wishes.includes(p.id) ? "♥ Saved" : "♡ Save"}</button>
          </div>
          <details open><summary>Fragrance notes</summary>
            <div className="sf-pyr">
              {p.top && <div><span>Top</span><em>{p.top}</em></div>}
              {p.heart && <div><span>Heart</span><em>{p.heart}</em></div>}
              {p.base && <div><span>Base</span><em>{p.base}</em></div>}
            </div>
          </details>
          <details><summary>Description</summary><p>{p.description}</p></details>
          <details><summary>Ordering and delivery</summary><p>Add your fragrances to the bag and send the order on WhatsApp. We confirm the total, delivery charges and delivery time with you before dispatch.</p></details>
        </div>
      </section>
      <section className="sf-wrap sf-block">
        <div className="sf-head2"><div className="sf-eyebrow dark">Discover more</div><h2>You may also like</h2></div>
        <div className="sf-grid">{more.map((x) => <Tile key={x.id} p={x} s={s} add={add} wish={wishes.includes(x.id)} toggleWish={toggleWish} />)}</div>
      </section>
      <div className="sf-sticky"><div><b>{perfumeName(p)}</b><span>{priceLabel(p, s)}</span></div><button className="sf-btn" disabled={out} onClick={() => add(p)}>{out ? "Sold out" : "Add to bag"}</button></div>
    </>
  );
}

export function Cart({ s, cart, setCart, onClose }) {
  const [checkout, setCheckout] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const rows = cart.map((c) => ({ ...c, p: s.products.find((x) => x.id === c.id) })).filter((r) => r.p);
  const total = rows.reduce((a, r) => a + priceOf(r.p) * r.qty, 0);
  const setQty = (id, d) => setCart(cart.map((c) => (c.id === id ? { ...c, qty: c.qty + d } : c)).filter((c) => c.qty > 0));
  const hasUnpriced = rows.some((r) => !r.p.price);
  const submitOrder = async (e) => {
    e.preventDefault();
    if (!rows.length || busy) return;
    setBusy(true); setError("");
    const order = {
      customer: { name: customer.name.trim(), phone: customer.phone.trim(), address: customer.address.trim() },
      items: rows.map((r) => ({ id: r.p.id, name: perfumeName(r.p), size: r.p.size || "", quantity: r.qty, unitPrice: priceOf(r.p) || 0 })),
      total, currency: s.currency || "PKR", status: "pending", createdAt: new Date().toISOString(),
    };
    const waWindow = s.contact.whatsapp ? window.open("about:blank", "_blank") : null;
    try {
      let orderId;
      if (db && !demoMode) {
        const saved = await addDoc(collection(db, "orders"), { ...order, createdAt: serverTimestamp() });
        orderId = saved.id;
      } else {
        orderId = "local-" + Date.now().toString(36);
        const key = "muaver-local-orders-v1";
        const existing = JSON.parse(localStorage.getItem(key) || "[]");
        existing.unshift({ ...order, id: orderId });
        localStorage.setItem(key, JSON.stringify(existing));
        window.dispatchEvent(new Event("muaver-orders-updated"));
      }
      const message = "Hello " + brandName(s) + ", I would like to order (" + orderId + "):\n" + order.items.map((item) => "- " + item.name + " (" + item.size + ") x" + item.quantity).join("\n") + "\nTotal: " + (hasUnpriced ? order.currency + " [price to confirm]" : money(total, s.currency)) + "\n\nCustomer: " + (order.customer.name || "Not provided") + "\nPhone: " + order.customer.phone + "\nDelivery address: " + order.customer.address;
      if (s.contact.whatsapp) {
        const url = waLink(s.contact.whatsapp, message);
        if (waWindow) waWindow.location.href = url;
        else window.location.href = url;
      }
      setCart([]);
      setCustomer({ name: "", phone: "", address: "" });
      setCheckout(false);
      if (!s.contact.whatsapp) setError("Order saved, but the store WhatsApp number is not configured in Admin → Store and contact.");
    } catch (err) {
      if (waWindow) waWindow.close();
      setError("Order could not be saved: " + (err?.code || err?.message || "check Firebase settings and Firestore rules"));
    }
    setBusy(false);
  };
  return (
    <>
      <div className="sf-overlay" onClick={onClose} />
      <aside className="sf-drawer" aria-label="Shopping bag">
        <header><h3>Your bag</h3><button className="sf-link" onClick={onClose}>Close</button></header>
        <div className="sf-items">
          {rows.length === 0 && <div className="sf-empty" style={{ marginTop: 20 }}>Your bag is empty.</div>}
          {rows.map((r) => (
            <div className="sf-line" key={r.id}>
              <div className="sf-thumb"><Pic src={r.p.image} label={perfumeName(r.p) + " perfume"} /></div>
              <div><A href={"#product-" + r.p.id} onClick={onClose} className="sf-rname">{perfumeName(r.p)}</A><div className="sf-muted">{r.p.size}</div>
                <div className="sf-qty"><button onClick={() => setQty(r.id, -1)} aria-label="Less">−</button><span>{r.qty}</span><button onClick={() => setQty(r.id, 1)} aria-label="More">+</button></div></div>
              <div className="sf-num">{r.p.price ? money(priceOf(r.p) * r.qty, s.currency) : (s.currency || "PKR") + " [price]"}</div>
            </div>
          ))}
          {checkout && <form id="sf-checkout" onSubmit={submitOrder} style={{ display: "grid", gap: 12, paddingTop: 16 }}>
            <h4 style={{ margin: 0 }}>Delivery details</h4>
            <label className="f">Full name<input autoComplete="name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} /></label>
            <label className="f">Phone / WhatsApp number<input type="tel" autoComplete="tel" inputMode="tel" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} required /></label>
            <label className="f">Delivery address<textarea autoComplete="street-address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} required rows="3" /></label>
            {error && <small role="alert" style={{ color: "#a32929" }}>{error}</small>}
            {demoMode && <small className="sf-muted">Demo mode: this order is saved only in this browser. Configure Firebase to share it with the admin on other devices.</small>}
          </form>}
        </div>
        <footer>
          <div className="sf-total"><span>Total</span><b>{hasUnpriced ? (s.currency || "PKR") + " [price]" : money(total, s.currency)}</b></div>
          {!checkout ? <button className="sf-btn" disabled={!rows.length} onClick={() => { setError(""); setCheckout(true); }}>Continue to delivery details</button> : <>
            <button className="sf-btn" type="submit" form="sf-checkout" disabled={!rows.length || busy}>{busy ? "Saving order…" : "Place order and continue to WhatsApp"}</button>
            <button className="sf-link" type="button" onClick={() => setCheckout(false)}>Back to bag</button>
          </>}
          {!checkout && <div className="sf-muted" style={{ textAlign: "center", fontSize: 12 }}>Phone number and delivery address are required to place an order.</div>}
          {error && !checkout && <small role="alert" style={{ color: "#a32929" }}>{error}</small>}
        </footer>
      </aside>
    </>
  );
}

export function Story({ s }) {
  const paras = String(s.story.body || "").split(/\n\s*\n/);
  return (
    <section className="sf-story" id="story">
      <div className="sf-wrap sf-story-in">
        <div className="sf-story-img"><Pic src={s.story.image || s.products.find((p) => /venora/i.test(p.name))?.image} label={s.brand.name + " brand story"} /></div>
        <div>
          <div className="sf-eyebrow">Our story</div>
          <h2>{s.story.title || <>Crafted For <em>Distinction</em></>}</h2>
          <div className="sf-story-body">{paras.filter(Boolean).map((t, i) => <p key={i}>{t}</p>)}</div>
          <A className="sf-btn glass" href="#story">Read our story</A>
        </div>
      </div>
    </section>
  );
}

export function Footer({ s }) {
  const c = s.contact;
  return (
    <footer className="sf-foot" id="contact">
      <div className="sf-wrap sf-cols">
        <div><div className="sf-flogo">{brandName(s)}</div><p className="sf-ftag">{s.brand.tagline}</p></div>
        <div><h4>Shop</h4><ul><li><A href="#collection">All perfumes</A></li>{s.categories.map((x) => <li key={x}><A href={"#cat-" + slug(x)}>{x}</A></li>)}<li><A href="#sale">Sale</A></li></ul></div>
        <div><h4>Brand</h4><ul><li><A href="#story">Our story</A></li><li><A href="#limited">Limited edition</A></li></ul></div>
        <div><h4>Contact</h4><ul>
          {c.whatsapp && <li><A href={waLink(c.whatsapp, "Hello " + brandName(s))} target="_blank" rel="noopener">WhatsApp +{c.whatsapp}</A></li>}
          {c.instagram && <li><A href={"https://instagram.com/" + c.instagram} target="_blank" rel="noopener">Instagram @{c.instagram}</A></li>}
          {c.email && <li>{c.email}</li>}
          {c.city && <li>{c.city}</li>}
        </ul></div>
      </div>
      <div className="sf-credit"><div className="sf-wrap"><span>© {new Date().getFullYear()} {brandName(s)}. All rights reserved.</span><span>Website by <b>AUHS Dynamics</b></span></div></div>
    </footer>
  );
}

