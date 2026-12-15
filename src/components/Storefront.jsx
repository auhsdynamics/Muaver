import React, { useState, useEffect, useMemo, useRef } from "react";
import { A, Em, Pic, money, onSale, soldOut, pct, waLink } from "../lib/helpers.jsx";

/* ---------------- STOREFRONT ---------------- */

export const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const filterFromHash = (h, s) => {
  if (h === "sale") return "Sale";
  if (h === "limited") return "Limited";
  if (h.indexOf("cat-") === 0) return s.categories.find((c) => "cat-" + slug(c) === h) || "All";
  return "All";
};
export const priceOf = (p) => (onSale(p) ? p.salePrice : p.price);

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
  const logoUrl = "https://i.ibb.co/n8NJHbZJ/426d921c-acd6-497c-9881-3a03b6a0ce22-removalai-preview.png";
  return (
    <A className="sf-logo" href="#" aria-label={s.brand.name}>
      <img src={logoUrl} alt="" />
      <span className="sf-brand-name">{s.brand.name}</span>
    </A>
  );
}

export function Header({ s, count, openCart, openSearch, openMenu, canEdit }) {
  return (
    <header className="sf-head">
      <div className="sf-wrap sf-hrow">
        <div className="sf-left">
          <button className="sf-link sf-burger" onClick={openMenu} aria-label="Open menu">Menu</button>
          <Logo s={s} />
        </div>
        <nav className="sf-nav" aria-label="Main">
          <A href="#collection">All perfumes</A>
          {s.categories.map((c) => <A key={c} href={"#cat-" + slug(c)}>{c}</A>)}
          <A href="#sale">Sale</A>
          <A href="#story">Our story</A>
        </nav>
        <div className="sf-right">
          <button className="sf-link" onClick={openSearch}>Search</button>
          {canEdit && <A className="sf-link sf-adm" href="#admin">Admin</A>}
          <button className="sf-link" onClick={openCart}>Bag ({count})</button>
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
        <A href="#collection">All perfumes</A>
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
  const res = t ? s.products.filter((p) => [p.name, p.category, p.top, p.heart, p.base].join(" ").toLowerCase().includes(t)) : [];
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
                <div className="sf-thumb"><Pic src={p.image} /></div>
                <div><div className="sf-rname">{p.name}</div><div className="sf-muted">{p.category} · {money(priceOf(p), s.currency)}</div></div>
              </A>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function bannerHref(b, s) {
  if (b.link === "whatsapp") return waLink(s.contact.whatsapp, "Hello " + s.brand.name + ", I would like to place an order.");
  return b.link || "#collection";
}

export function Banners({ s }) {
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

export function Categories({ s }) {
  const tiles = s.categories.map((c) => ({ t: c, h: "#cat-" + slug(c), n: s.products.filter((p) => p.category === c).length }));
  return (
    <section className="sf-wrap sf-block">
      <div className="sf-head2"><div className="sf-eyebrow dark">Shop by</div><h2>Find your signature</h2></div>
      <div className="sf-tiles">
        {tiles.map((x, i) => (
          <A key={x.t} href={x.h} className={"sf-tile t" + (i % 3)}>
            <span className="sf-tile-m" aria-hidden="true">M</span>
            <span className="sf-tile-txt"><b>{x.t}</b><small>{x.n} {x.n === 1 ? "fragrance" : "fragrances"}</small><i>Shop now</i></span>
          </A>
        ))}
      </div>
    </section>
  );
}

export function Tile({ p, s, add, wish, toggleWish }) {
  const out = soldOut(p);
  return (
    <article className="sf-card">
      <div className="sf-img">
        <A href={"#product-" + p.id} aria-label={p.name}><Pic src={p.image} label={p.name} /></A>
        <div className="sf-badges">
          {onSale(p) && <span className="sale">Sale −{pct(p)}%</span>}
          {p.limited && <span className="limited">Limited edition</span>}
          {p.isNew && <span>New</span>}
          {out && <span className="out">Sold out</span>}
        </div>
        <button className={"sf-heart" + (wish ? " on" : "")} onClick={() => toggleWish(p.id)} aria-pressed={wish} aria-label={wish ? "Remove from wishlist" : "Add to wishlist"}>{wish ? "♥" : "♡"}</button>
        <button className="sf-quick" disabled={out} onClick={() => add(p)}>{out ? "Sold out" : "Quick add"}</button>
      </div>
      <A className="sf-cinfo" href={"#product-" + p.id}>
        <span className="sf-ccat">{p.category}</span>
        <span className="sf-cname">{p.name}</span>
        <span className="sf-cprice"><b>{money(priceOf(p), s.currency)}</b>{onSale(p) && <s>{money(p.price, s.currency)}</s>}<em>{p.size}</em></span>
      </A>
    </article>
  );
}

export function Collection({ s, hash, add, wishes, toggleWish }) {
  const f = filterFromHash(hash, s);
  const filters = [["All", "#collection"], ["Sale", "#sale"], ["Limited", "#limited"], ...s.categories.map((c) => [c, "#cat-" + slug(c)])];
  const list = s.products.filter((p) => f === "All" || (f === "Sale" ? onSale(p) : f === "Limited" ? p.limited : p.category === f));
  return (
    <section className="sf-wrap sf-block" id="collection">
      <div className="sf-head2 row">
        <div><div className="sf-eyebrow dark">The collection</div><h2>{f === "All" ? "All perfumes" : f === "Sale" ? "Sale" : f === "Limited" ? "Limited edition" : f}</h2></div>
        <div className="sf-tabs" role="group" aria-label="Filter">
          {filters.map(([x, h]) => <A key={x} href={h} className={f === x ? "on" : ""}>{x}</A>)}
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
  const msg = "Hello " + s.brand.name + ", I would like to order " + p.name + " (" + p.size + ") for " + money(priceOf(p), s.currency) + ".";
  const more = s.products.filter((x) => x.id !== p.id).slice(0, 4);
  return (
    <>
      <div className="sf-wrap sf-crumbs"><A href="#">Home</A><span>/</span><A href="#collection">Perfumes</A><span>/</span><span>{p.name}</span></div>
      <section className="sf-wrap sf-pdp">
        <div className="sf-gallery">
          <div className="sf-img big"><Pic src={p.image} label={p.name} />
            <div className="sf-badges">{onSale(p) && <span className="sale">Sale −{pct(p)}%</span>}{p.limited && <span className="limited">Limited edition</span>}{p.isNew && <span>New</span>}</div>
          </div>
        </div>
        <div className="sf-buy">
          <div className="sf-ccat">{p.category}</div>
          <h1>{p.name}</h1>
          <div className="sf-cprice big"><b>{money(priceOf(p), s.currency)}</b>{onSale(p) && <s>{money(p.price, s.currency)}</s>}</div>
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
      <div className="sf-sticky"><div><b>{p.name}</b><span>{money(priceOf(p), s.currency)}</span></div><button className="sf-btn" disabled={out} onClick={() => add(p)}>{out ? "Sold out" : "Add to bag"}</button></div>
    </>
  );
}

export function Cart({ s, cart, setCart, onClose }) {
  const rows = cart.map((c) => ({ ...c, p: s.products.find((x) => x.id === c.id) })).filter((r) => r.p);
  const total = rows.reduce((a, r) => a + priceOf(r.p) * r.qty, 0);
  const setQty = (id, d) => setCart(cart.map((c) => (c.id === id ? { ...c, qty: c.qty + d } : c)).filter((c) => c.qty > 0));
  const msg = "Hello " + s.brand.name + ", I would like to order:\n" + rows.map((r) => "- " + r.p.name + " (" + r.p.size + ") x" + r.qty).join("\n") + "\nTotal: " + money(total, s.currency);
  return (
    <>
      <div className="sf-overlay" onClick={onClose} />
      <aside className="sf-drawer" aria-label="Shopping bag">
        <header><h3>Your bag</h3><button className="sf-link" onClick={onClose}>Close</button></header>
        <div className="sf-items">
          {rows.length === 0 && <div className="sf-empty" style={{ marginTop: 20 }}>Your bag is empty.</div>}
          {rows.map((r) => (
            <div className="sf-line" key={r.id}>
              <div className="sf-thumb"><Pic src={r.p.image} /></div>
              <div><A href={"#product-" + r.p.id} onClick={onClose} className="sf-rname">{r.p.name}</A><div className="sf-muted">{r.p.size}</div>
                <div className="sf-qty"><button onClick={() => setQty(r.id, -1)} aria-label="Less">−</button><span>{r.qty}</span><button onClick={() => setQty(r.id, 1)} aria-label="More">+</button></div></div>
              <div className="sf-num">{money(priceOf(r.p) * r.qty, s.currency)}</div>
            </div>
          ))}
        </div>
        <footer>
          <div className="sf-total"><span>Total</span><b>{money(total, s.currency)}</b></div>
          <A className="sf-btn" style={rows.length ? null : { pointerEvents: "none", opacity: 0.45 }} href={waLink(s.contact.whatsapp, msg)} target="_blank" rel="noopener">Send order on WhatsApp</A>
          <div className="sf-muted" style={{ textAlign: "center", fontSize: 12 }}>We confirm price and delivery on WhatsApp.</div>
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
        <div className="sf-story-img"><Pic src={s.story.image} label={s.brand.name} /></div>
        <div>
          <div className="sf-eyebrow">Our story</div>
          <h2>{s.story.title}</h2>
          <div className="sf-story-body">{paras.map((t, i) => <p key={i}>{t}</p>)}</div>
          <div className="sf-tag">{s.brand.tagline}</div>
        </div>
      </div>
    </section>
  );
}

export function Footer({ s }) {
  const c = s.contact;
  return (
    <footer className="sf-foot" id="contact">
      <div className="sf-perks"><div className="sf-wrap">{s.perks.map((k, i) => <div key={i}><h4>{k.t}</h4><p>{k.d}</p></div>)}</div></div>
      <div className="sf-wrap sf-cols">
        <div><div className="sf-flogo"><img src="https://i.ibb.co/n8NJHbZJ/426d921c-acd6-497c-9881-3a03b6a0ce22-removalai-preview.png" alt={s.brand.name} /></div><p className="sf-ftag">{s.brand.tagline}</p></div>
        <div><h4>Shop</h4><ul><li><A href="#collection">All perfumes</A></li>{s.categories.map((x) => <li key={x}><A href={"#cat-" + slug(x)}>{x}</A></li>)}<li><A href="#sale">Sale</A></li></ul></div>
        <div><h4>Brand</h4><ul><li><A href="#story">Our story</A></li><li><A href="#limited">Limited edition</A></li></ul></div>
        <div><h4>Contact</h4><ul>
          {c.whatsapp && <li><A href={waLink(c.whatsapp, "Hello " + s.brand.name)} target="_blank" rel="noopener">WhatsApp +{c.whatsapp}</A></li>}
          {c.instagram && <li><A href={"https://instagram.com/" + c.instagram} target="_blank" rel="noopener">Instagram @{c.instagram}</A></li>}
          {c.email && <li>{c.email}</li>}
          {c.city && <li>{c.city}</li>}
        </ul></div>
      </div>
      <div className="sf-credit"><div className="sf-wrap"><span>© {new Date().getFullYear()} {s.brand.name}. All rights reserved.</span><span>Website by <b>AUHS Dynamics</b></span></div></div>
    </footer>
  );
}

