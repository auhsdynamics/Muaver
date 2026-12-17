import React, { useState, useEffect } from "react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../firebase.js";
import { A, Pic, money, onSale, soldOut, uid } from "../lib/helpers.jsx";

/* ---------------- ADMIN ---------------- */

const ICONS = {
  grid: "M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z",
  box: "M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10",
  image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M8.5 9.5h.01",
  mega: "M3 10v4h4l8 5V5L7 10zM18 8a5 5 0 010 8",
  book: "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13",
  cog: "M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-2-4-2 1-2-1-1-2h-4l-1 2-2 1-2-1-2 4 2 1v2l-2 1 2 4 2-1 2 1 1 2h4l1-2 2-1 2 1 2-4-2-1z",
};
const Icon = ({ n }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[n]} /></svg>;

function ImageField({ label, value, onChange, note }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const liveUrl = /^https?:\/\//i.test((value || "").trim());
  const validateUrl = () => {
    const v = (value || "").trim();
    if (!v) { setMsg(""); return; }
    if (!/^https?:\/\//i.test(v)) setMsg("Use a live image link starting with https:// or http://.");
    else setMsg("");
  };
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!storage) { setMsg("Firebase Storage is not set up yet."); return; }
    if (f.size > 5 * 1024 * 1024) { setMsg("This image is larger than 5 MB. Please use a smaller one."); return; }
    setBusy(true); setMsg("");
    try {
      const r = ref(storage, "site/" + Date.now() + "-" + f.name.replace(/[^a-zA-Z0-9._-]/g, "_"));
      await uploadBytes(r, f);
      onChange(await getDownloadURL(r));
    } catch (er) { setMsg("Upload failed: " + (er && er.message ? er.message : "please try again")); }
    setBusy(false);
  };
  return (
    <div className="f full" style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--muted)" }}>{label}</span>
      <div className="imgf">
        <div className="prev">{value ? <img src={value} alt="" /> : <span>No image</span>}</div>
        <div className="ctl">
          <input type="url" placeholder="Paste live image link (https://...)" value={value || ""} onChange={(e) => { setMsg(""); onChange(e.target.value.trim()); }} onBlur={validateUrl} aria-label={label + " live image URL"} />
          <div className="r">
            {liveUrl && <a className="btn ghost small" href={value.trim()} target="_blank" rel="noopener noreferrer">Open live link</a>}
            <label className="btn ghost small" style={{ cursor: "pointer" }}>{busy ? "Uploading..." : "Upload image"}<input type="file" accept="image/*" hidden onChange={pick} /></label>
            {value && <button className="btn ghost small" onClick={() => { setMsg(""); onChange(""); }}>Remove</button>}
          </div>
          <small style={{ color: "var(--muted)" }}>{note || "Paste a live image link or upload a file (up to 5 MB)."}</small>
          {msg && <small style={{ color: "var(--danger)" }}>{msg}</small>}
        </div>
      </div>
    </div>
  );
}

const Field = ({ label, hint, full, children }) => <label className={"f" + (full ? " full" : "")}>{label}{children}{hint && <small>{hint}</small>}</label>;
const Toggle = ({ label, checked, onChange }) => <label className="tgl"><input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>;

function ProductSheet({ init, cats, onSave, onClose }) {
  const [p, setP] = useState(() => ({
    ...init,
    saleEnabled: init.saleEnabled ?? (Number(init.salePrice) > 0 && Number(init.salePrice) < Number(init.price)),
  }));
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const num = (k) => (e) => set(k, e.target.value === "" ? 0 : Math.max(0, Number(e.target.value)));
  const ok = p.name.trim();
  return (
    <div className="drawer-form" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Product form">
        <header><h3>{init.name ? "Edit product" : "New product"}</h3><button className="arrow" onClick={onClose} aria-label="Close">×</button></header>
        <div className="bd">
          <div className="form">
            <Field label="Product name" full><input id="pf-name" value={p.name} onChange={(e) => set("name", e.target.value)} /></Field>
            <Field label="Category"><select id="pf-cat" value={p.category} onChange={(e) => set("category", e.target.value)}>{cats.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Size"><input id="pf-size" value={p.size} onChange={(e) => set("size", e.target.value)} placeholder="50 ml" /></Field>
            <Field label="Original price (crossed out)"><input id="pf-price" type="number" min="0" value={p.price || ""} onChange={num("price")} /></Field>
            <Field label="Current / sale price" hint="Used as the current price when discounts are enabled; it must be below the original price."><input id="pf-sale" type="number" min="0" value={p.salePrice || ""} onChange={num("salePrice")} disabled={!p.saleEnabled} /></Field>
            <div className="f full"><Toggle label="Enable discount: show current price and cross out original price" checked={p.saleEnabled} onChange={(v) => set("saleEnabled", v)} /></div>
            <Field label="Stock" hint="0 shows Sold out."><input id="pf-stock" type="number" min="0" value={p.stock === 0 ? "0" : p.stock || ""} onChange={num("stock")} /></Field>
            <div className="f" style={{ alignContent: "end", gap: 10 }}>
              <Toggle label="Limited edition badge" checked={p.limited} onChange={(v) => set("limited", v)} />
              <Toggle label="New badge" checked={p.isNew} onChange={(v) => set("isNew", v)} />
            </div>
            <Field label="Top notes"><input id="pf-top" value={p.top} onChange={(e) => set("top", e.target.value)} /></Field>
            <Field label="Heart notes"><input id="pf-heart" value={p.heart} onChange={(e) => set("heart", e.target.value)} /></Field>
            <Field label="Base notes" full><input id="pf-base" value={p.base} onChange={(e) => set("base", e.target.value)} /></Field>
            <Field label="Description" full><textarea id="pf-desc" value={p.description} onChange={(e) => set("description", e.target.value)} /></Field>
            <ImageField label="Product image" value={p.image} onChange={(v) => set("image", v)} note="Square or 4:5 photos on a plain background look best. Without an image, a gold M placeholder is shown." />
          </div>
        </div>
        <div className="ft"><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn" disabled={!ok} onClick={() => onSave({ ...p, name: p.name.trim(), saleEnabled: !!p.saleEnabled })}>Save product</button></div>
      </div>
    </div>
  );
}

const blankProduct = (cat) => ({ id: uid("p"), name: "", category: cat, price: 0, salePrice: 0, saleEnabled: false, size: "50 ml", top: "", heart: "", base: "", description: "", image: "", limited: false, isNew: false, stock: 10 });

function Dashboard({ s, go }) {
  const sale = s.products.filter(onSale).length;
  const lim = s.products.filter((p) => p.limited).length;
  const out = s.products.filter(soldOut).length;
  const low = s.products.filter((p) => p.stock > 0 && p.stock <= 5);
  const value = s.products.reduce((a, p) => a + (onSale(p) ? p.salePrice : p.price) * Math.max(0, p.stock), 0);
  return (
    <>
      <div className="stats">
        <div className="stat"><small>Products</small><b>{s.products.length}</b></div>
        <div className="stat"><small>On sale</small><b>{sale}</b></div>
        <div className="stat"><small>Limited edition</small><b>{lim}</b></div>
        <div className="stat"><small>Sold out</small><b>{out}</b></div>
        <div className="stat"><small>Stock value</small><b style={{ fontSize: 26, paddingTop: 8 }}>{money(value, s.currency)}</b></div>
      </div>
      <div className="panel">
        <h3>Needs attention</h3><p className="hint">Based on your current stock and settings.</p>
        <div style={{ display: "grid", gap: 10 }}>
          {low.map((p) => <div key={p.id}><span className="pill r">Low stock</span>{p.name} has {p.stock} left.</div>)}
          {s.products.filter(soldOut).map((p) => <div key={p.id}><span className="pill r">Sold out</span>{p.name} is hidden from ordering.</div>)}
          {s.contact.whatsapp === "923000000000" && <div><span className="pill g">Setup</span>Add your real WhatsApp number in Store and contact.</div>}
          {s.products.some((p) => !p.image) && <div><span className="pill g">Setup</span>Some products have no photo yet and show a placeholder.</div>}
          {!low.length && !out && s.contact.whatsapp !== "923000000000" && <div><span className="pill k">All good</span>Nothing needs attention.</div>}
        </div>
      </div>
      <div className="panel">
        <h3>Quick actions</h3><p className="hint">Changes stay in a draft until you press Publish changes.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn small" onClick={() => go("products")}>Add or edit products</button>
          <button className="btn ghost small" onClick={() => go("banners")}>Edit banners</button>
          <button className="btn ghost small" onClick={() => go("announce")}>Edit announcement bar</button>
        </div>
      </div>
    </>
  );
}

function ProductsAdmin({ s, upd }) {
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState("");
  const list = s.products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const save = (p) => { upd((d) => { const i = d.products.findIndex((x) => x.id === p.id); if (i >= 0) d.products[i] = p; else d.products.push(p); }); setEdit(null); };
  const del = (p) => { if (delId === p.id) { upd((d) => { d.products = d.products.filter((x) => x.id !== p.id); }); setDelId(null); } else setDelId(p.id); };
  const [delId, setDelId] = useState(null);
  return (
    <div className="panel">
      <div style={{ display: "flex", gap: 12, justifyContent: "space-between", flexWrap: "wrap", marginBottom: 16 }}>
        <input style={{ maxWidth: 280 }} placeholder="Search products" aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn small" onClick={() => setEdit(blankProduct(s.categories[0]))}>+ Add product</button>
      </div>
      <div className="tbl-wrap"><table>
        <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Badges</th><th></th></tr></thead>
        <tbody>
          {list.map((p, i) => (
            <tr key={p.id}>
              <td><div className="nm"><div className="th"><Pic src={p.image} /></div><div><div style={{ fontWeight: 500 }}>{p.name}</div><div style={{ color: "var(--muted)", fontSize: 12 }}>{p.category} · {p.size}</div></div></div></td>
              <td>{onSale(p) ? <><b style={{ color: "var(--gold-soft)", fontWeight: 500 }}>{money(p.salePrice, s.currency)}</b><br /><s style={{ color: "var(--muted)", fontSize: 12 }}>{money(p.price, s.currency)}</s></> : money(p.price, s.currency)}</td>
              <td>{soldOut(p) ? <span className="pill r">Sold out</span> : p.stock}</td>
              <td>{onSale(p) && <span className="pill r">Sale</span>}{p.limited && <span className="pill g">Limited</span>}{p.isNew && <span className="pill">New</span>}</td>
              <td><div className="acts"><button className="btn ghost small" onClick={() => setEdit(p)}>Edit</button><button className="btn danger small" onClick={() => del(p)}>{delId === p.id ? "Confirm" : "Delete"}</button></div></td>
            </tr>
          ))}
          {!list.length && <tr><td colSpan="5" style={{ color: "var(--muted)", textAlign: "center", padding: 30 }}>No products found.</td></tr>}
        </tbody>
      </table></div>
      {edit && <ProductSheet init={edit} cats={s.categories} onSave={save} onClose={() => setEdit(null)} />}
    </div>
  );
}

function BannersAdmin({ s, upd }) {
  const mv = (i, d) => upd((x) => { const j = i + d; if (j < 0 || j >= x.banners.length) return; [x.banners[i], x.banners[j]] = [x.banners[j], x.banners[i]]; });
  const set = (i, k, v) => upd((x) => { x.banners[i][k] = v; });
  return (
    <>
      <div className="panel">
        <h3>Slider settings</h3><p className="hint">The banners at the top of your homepage slide automatically.</p>
        <div className="form">
          <div className="f"><Toggle label="Auto slide" checked={s.slider.autoplay} onChange={(v) => upd((x) => { x.slider.autoplay = v; })} /></div>
          <Field label="Seconds per banner"><input id="sl-sec" type="number" min="2" max="20" value={s.slider.seconds} onChange={(e) => upd((x) => { x.slider.seconds = Number(e.target.value) || 5; })} /></Field>
        </div>
      </div>
      {s.banners.map((b, i) => (
        <div className="panel" key={b.id}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
            <h3>Banner {i + 1}</h3>
            <div style={{ display: "flex", gap: 6 }}>
              <button className="btn ghost small" disabled={i === 0} onClick={() => mv(i, -1)} aria-label="Move up">↑</button>
              <button className="btn ghost small" disabled={i === s.banners.length - 1} onClick={() => mv(i, 1)} aria-label="Move down">↓</button>
              <button className="btn danger small" onClick={() => upd((x) => { x.banners.splice(i, 1); })}>Remove</button>
            </div>
          </div>
          <div className="form">
            <Field label="Small heading"><input id={"bn-e" + i} value={b.eyebrow} onChange={(e) => set(i, "eyebrow", e.target.value)} /></Field>
            <Field label="Button text"><input id={"bn-c" + i} value={b.cta} onChange={(e) => set(i, "cta", e.target.value)} /></Field>
            <Field label="Main title" full hint="Put *stars* around words to show them in gold italic."><input id={"bn-t" + i} value={b.title} onChange={(e) => set(i, "title", e.target.value)} /></Field>
            <Field label="Banner text" full><textarea id={"bn-s" + i} value={b.subtitle} onChange={(e) => set(i, "subtitle", e.target.value)} /></Field>
            <Field label="Button link" full hint="Use #collection, #story, a full https:// link, or the word whatsapp to open a WhatsApp chat."><input id={"bn-l" + i} value={b.link} onChange={(e) => set(i, "link", e.target.value)} /></Field>
            <ImageField label="Desktop banner image" value={b.desktopImage || b.image || ""} onChange={(v) => set(i, "desktopImage", v)} note="Recommended for laptops and desktops: wide 16:9 or 21:9 image." />
            <ImageField label="Mobile banner image" value={b.mobileImage || b.image || ""} onChange={(v) => set(i, "mobileImage", v)} note="Recommended for phones: portrait or 4:5 image. If empty, desktop image will be used." />
          </div>
        </div>
      ))}
      <div><button className="btn small" onClick={() => upd((x) => { x.banners.push({ id: uid("b"), eyebrow: "New banner", title: "Your *headline* here", subtitle: "Write a short line about this offer.", cta: "Shop now", link: "#collection", image: "", desktopImage: "", mobileImage: "" }); })}>+ Add banner</button></div>
    </>
  );
}

function AnnounceAdmin({ s, upd }) {
  const a = s.announce;
  const set = (k, v) => upd((x) => { x.announce[k] = v; });
  return (
    <div className="panel">
      <h3>Announcement bar</h3><p className="hint">A thin bar above the header. Use it for sales, delivery news or a new drop.</p>
      <div className="form">
        <div className="f full"><Toggle label="Show the announcement bar" checked={a.enabled} onChange={(v) => set("enabled", v)} /></div>
        <Field label="Message" full><input id="an-text" value={a.text} onChange={(e) => set("text", e.target.value)} /></Field>
        <Field label="Link text"><input id="an-lt" value={a.linkText} onChange={(e) => set("linkText", e.target.value)} /></Field>
        <Field label="Link"><input id="an-l" value={a.link} onChange={(e) => set("link", e.target.value)} /></Field>
      </div>
    </div>
  );
}

function StoryAdmin({ s, upd }) {
  const set = (k, v) => upd((x) => { x.story[k] = v; });
  return (
    <div className="panel">
      <h3>Brand story</h3><p className="hint">Shown in the Our story section. Leave a blank line between paragraphs.</p>
      <div className="form">
        <Field label="Title" full><input id="st-t" value={s.story.title} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="Story" full><textarea id="st-b" style={{ minHeight: 220 }} value={s.story.body} onChange={(e) => set("body", e.target.value)} /></Field>
        <ImageField label="Story image" value={s.story.image} onChange={(v) => set("image", v)} />
      </div>
    </div>
  );
}

function SettingsAdmin({ s, upd }) {
  const set = (g, k, v) => upd((x) => { x[g][k] = v; });
  return (
    <>
      <div className="panel">
        <h3>Brand</h3><p className="hint">Name, tagline and logo.</p>
        <div className="form">
          <Field label="Brand name"><input id="br-n" value={s.brand.name} onChange={(e) => set("brand", "name", e.target.value)} /></Field>
          <Field label="Tagline"><input id="br-t" value={s.brand.tagline} onChange={(e) => set("brand", "tagline", e.target.value)} /></Field>
          <ImageField label="Logo" value={s.brand.logo} onChange={(v) => set("brand", "logo", v)} note="A transparent PNG or SVG works best. Without a logo, the brand name is shown in gold lettering." />
        </div>
      </div>
      <div className="panel">
        <h3>Contact and ordering</h3><p className="hint">Orders from the bag open a WhatsApp chat with this number.</p>
        <div className="form">
          <Field label="WhatsApp number" hint="Country code, digits only. Example: 923001234567"><input id="ct-w" inputMode="numeric" value={s.contact.whatsapp} onChange={(e) => set("contact", "whatsapp", e.target.value.replace(/\D/g, ""))} /></Field>
          <Field label="Instagram username" hint="Without @"><input id="ct-i" value={s.contact.instagram} onChange={(e) => set("contact", "instagram", e.target.value.replace("@", ""))} /></Field>
          <Field label="Email"><input id="ct-e" value={s.contact.email} onChange={(e) => set("contact", "email", e.target.value)} /></Field>
          <Field label="City or address"><input id="ct-c" value={s.contact.city} onChange={(e) => set("contact", "city", e.target.value)} /></Field>
          <Field label="Currency label"><input id="ct-cur" value={s.currency} onChange={(e) => upd((x) => { x.currency = e.target.value; })} /></Field>
          <Field label="Categories" hint="Separate with commas."><input id="ct-cat" defaultValue={s.categories.join(", ")} onBlur={(e) => upd((x) => { const c = e.target.value.split(",").map((t) => t.trim()).filter(Boolean); if (c.length) x.categories = c; })} /></Field>
        </div>
      </div>
      <div className="panel">
        <h3>SEO (Google search)</h3><p className="hint">The title and description people see on Google. Keep the title under 60 characters and the description under 160.</p>
        <div className="form">
          <Field label="SEO title" full hint={(s.seo.title || "").length + " characters"}><input id="seo-t" value={s.seo.title} onChange={(e) => set("seo", "title", e.target.value)} /></Field>
          <Field label="SEO description" full hint={(s.seo.description || "").length + " characters"}><textarea id="seo-d" value={s.seo.description} onChange={(e) => set("seo", "description", e.target.value)} /></Field>
        </div>
      </div>
      <div className="panel">
        <h3>Highlights strip</h3><p className="hint">Three short points shown under the banners.</p>
        <div className="form">
          {s.perks.map((k, i) => (
            <React.Fragment key={i}>
              <Field label={"Point " + (i + 1) + " title"}><input id={"pk-t" + i} value={k.t} onChange={(e) => upd((x) => { x.perks[i].t = e.target.value; })} /></Field>
              <Field label={"Point " + (i + 1) + " text"}><input id={"pk-d" + i} value={k.d} onChange={(e) => upd((x) => { x.perks[i].d = e.target.value; })} /></Field>
            </React.Fragment>
          ))}
        </div>
      </div>
      <div className="panel">
        <h3>Luxury intro</h3><p className="hint">The fullscreen opening on the first homepage visit in a session, or on every fresh visit.</p>
        <div className="form">
          <div className="f full"><Toggle label="Show luxury intro" checked={s.intro?.enabled !== false} onChange={(v) => upd((x) => { x.intro = x.intro || {}; x.intro.enabled = v; })} /></div>
          <div className="f full"><Toggle label="Play on every visit (otherwise once per session)" checked={s.intro?.repeatMode === "visit"} onChange={(v) => upd((x) => { x.intro = x.intro || {}; x.intro.repeatMode = v ? "visit" : "session"; })} /></div>
          <Field label="Intro brand name"><input id="in-n" value={s.intro?.name ?? s.brand.name} onChange={(e) => upd((x) => { x.intro = x.intro || {}; x.intro.name = e.target.value; })} /></Field>
          <Field label="Intro tagline"><input id="in-t" value={s.intro?.tagline ?? s.brand.tagline} onChange={(e) => upd((x) => { x.intro = x.intro || {}; x.intro.tagline = e.target.value; })} /></Field>
          <Field label="Credit line" full><input id="in-c" value={s.intro?.credit || "By Ashar Ul Haq Siddiqui"} onChange={(e) => upd((x) => { x.intro = x.intro || {}; x.intro.credit = e.target.value; })} /></Field>
          <ImageField label="Intro logo (optional)" value={s.intro?.logo || s.brand.logo || ""} onChange={(v) => upd((x) => { x.intro = x.intro || {}; x.intro.logo = v; })} note="If a logo URL is set, it replaces the animated letters." />
        </div>
      </div>
    </>
  );
}

function orderDate(value) {
  const date = value?.toDate ? value.toDate() : new Date(value || Date.now());
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

function OrdersAdmin({ orders, updateOrder, ordersError, onPrint }) {
  return <div className="panel">
    <h3>Customer orders</h3>
    <p className="hint">Orders are saved here before the customer continues to WhatsApp. Latest 100 orders are shown.</p>
    {ordersError && <p className="hint" role="alert" style={{ color: "var(--danger)" }}>{ordersError}</p>}
    {!orders.length ? <p className="hint">No orders yet.</p> : <div className="tbl-wrap"><table>
      <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead>
      <tbody>{orders.map((order) => <tr key={order.id}>
        <td><b>{order.id}</b><br /><small>{orderDate(order.createdAt)}</small></td>
        <td>{order.customer?.name || "Customer"}<br /><a href={"tel:" + (order.customer?.phone || "")}>{order.customer?.phone}</a><br /><small>{order.customer?.address}</small></td>
        <td>{(order.items || []).map((item, i) => <div key={item.id + "-" + i}>{item.name} ({item.size}) × {item.quantity}</div>)}</td>
        <td>{order.currency || "PKR"} {Number(order.total || 0).toLocaleString("en-PK")}</td>
        <td><select aria-label={"Order status " + order.id} value={order.status || "pending"} onChange={(e) => updateOrder(order.id, e.target.value)}>
          {["pending", "confirmed", "completed", "cancelled"].map((status) => <option key={status} value={status}>{status}</option>)}
        </select></td>
        <td><button className="btn ghost small" onClick={() => onPrint(order)}>Print</button></td>
      </tr>)}</tbody>
    </table></div>}
  </div>;
}

function PrintableOrder({ order }) {
  if (!order) return null;
  return <article className="print-order">
    <h1>MUAVÉR — Order</h1><p><b>Order ID:</b> {order.id}</p><p><b>Order date:</b> {orderDate(order.createdAt)}</p>
    <h2>Customer</h2><p>{order.customer?.name || "Customer"}</p><p><b>Phone:</b> {order.customer?.phone}</p><p><b>Delivery address:</b> {order.customer?.address}</p>
    <h2>Items</h2><table><thead><tr><th>Product</th><th>Size</th><th>Qty</th><th>Unit price</th></tr></thead><tbody>
      {(order.items || []).map((item, i) => <tr key={item.id + "-" + i}><td>{item.name}</td><td>{item.size}</td><td>{item.quantity}</td><td>{order.currency || "PKR"} {Number(item.unitPrice || 0).toLocaleString("en-PK")}</td></tr>)}
    </tbody></table><h2>Total: {order.currency || "PKR"} {Number(order.total || 0).toLocaleString("en-PK")}</h2><p><b>Status:</b> {order.status || "pending"}</p>
  </article>;
}

const TABS = [
  ["dashboard", "Dashboard", "grid"], ["orders", "Orders", "box"], ["products", "Products", "box"], ["banners", "Banners", "image"],
  ["announce", "Announcement bar", "mega"], ["story", "Story", "book"], ["settings", "Store and contact", "cog"],
];

export function AdminShell({ s, upd, dirty, publish, discard, canEdit, busy, orders = [], updateOrder, ordersError }) {
  const [tab, setTab] = useState("dashboard");
  const [printOrder, setPrintOrder] = useState(null);
  useEffect(() => {
    if (!printOrder) return;
    const afterPrint = () => setPrintOrder(null);
    window.addEventListener("afterprint", afterPrint, { once: true });
    window.print();
    return () => window.removeEventListener("afterprint", afterPrint);
  }, [printOrder]);
  if (canEdit === false) {
    return (
      <div className="gate"><div className="panel">
        <h3>Admin access</h3>
        <p className="hint">Only the owner of this website can open the dashboard. Sign in to your Claude account that published this site, then reopen this page.</p>
        <A className="btn" href="#">Back to the store</A>
      </div></div>
    );
  }
  const title = TABS.find((t) => t[0] === tab)[1];
  return (
    <div className="adm">
      <aside>
        <div className="brand"><b>{s.brand.name}</b><small>Admin dashboard</small></div>
        {TABS.map(([k, l, ic]) => <button key={k} className={"tab" + (tab === k ? " on" : "")} onClick={() => setTab(k)}><Icon n={ic} />{l}</button>)}
        <A className="tab" href="#"><Icon n="grid" />View store</A>
        <div className="foot">Built by <b>AUHS Dynamics</b></div>
      </aside>
      <main>
        <div className="topbar"><div className="wrap">
          <h2>{title}</h2>
          <div className="acts">
            <span className={"dirty" + (dirty ? "" : " clean")}>{dirty ? "Unpublished changes" : "Everything is live"}</span>
            <button className="btn ghost small" disabled={!dirty || busy} onClick={discard}>Discard</button>
            <button className="btn small" disabled={!dirty || busy} onClick={publish}>{busy ? "Publishing…" : "Publish changes"}</button>
          </div>
        </div></div>
        <div className="wrap page">
          {tab === "dashboard" && <Dashboard s={s} go={setTab} />}
          {tab === "orders" && <OrdersAdmin orders={orders} updateOrder={updateOrder} ordersError={ordersError} onPrint={setPrintOrder} />}
          {tab === "products" && <ProductsAdmin s={s} upd={upd} />}
          {tab === "banners" && <BannersAdmin s={s} upd={upd} />}
          {tab === "announce" && <AnnounceAdmin s={s} upd={upd} />}
          {tab === "story" && <StoryAdmin s={s} upd={upd} />}
          {tab === "settings" && <SettingsAdmin s={s} upd={upd} />}
        </div>
      </main>
      <PrintableOrder order={printOrder} />
    </div>
  );
}

