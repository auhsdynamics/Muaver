import React, { useState, useEffect } from "react";
import { useStore } from "../lib/StoreContext.jsx";
import { A, useSeo, load, save, money, onSale } from "../lib/helpers.jsx";
import {
  Announce, Header, MenuSheet, Search, Banners, PromoBanners, Categories, Collection,
  ProductPage, Cart, Story, Footer, slug, perfumeName,
} from "./Storefront.jsx";

export default function Store({ filter = "", pid = null }) {
  const { site: s } = useStore();
  const [cart, setCart] = useState(() => load("muaver-cart", []));
  const [wishes, setWishes] = useState(() => load("muaver-wish", []));
  const [panel, setPanel] = useState("");
  const [bar, setBar] = useState(true);
  const [toast, setToast] = useState("");

  useEffect(() => save("muaver-cart", cart), [cart]);
  useEffect(() => save("muaver-wish", wishes), [wishes]);

  const toggleWish = (id) => setWishes((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  const add = (p) => {
    setCart((c) => (c.find((x) => x.id === p.id) ? c.map((x) => (x.id === p.id ? { ...x, qty: x.qty + 1 } : x)) : [...c, { id: p.id, qty: 1 }]));
    setToast(perfumeName(p) + " added to your bag");
    setTimeout(() => setToast(""), 1800);
  };
  const count = cart.reduce((a, c) => a + c.qty, 0);

  // ---- SEO ----
  const product = pid ? s.products.find((p) => p.id === pid) : null;
  const brandName = s.brand.name === "MUAVER" ? "MUAVÉR" : s.brand.name;
  const seoTitle = product ? perfumeName(product) + " | " + brandName : String(s.seo.title || brandName).replace(/MUAVER/g, "MUAVÉR");
  const seoDesc = product
    ? (product.description + " " + [product.top, product.heart, product.base].filter(Boolean).join(", ") + ". " + brandName + " " + product.size + ".").slice(0, 160)
    : s.seo.description;
  const ld = product
    ? {
        "@context": "https://schema.org", "@type": "Product", name: perfumeName(product), description: product.description,
        image: product.image ? [product.image] : undefined, brand: { "@type": "Brand", name: brandName },
        offers: product.price ? {
          "@type": "Offer", priceCurrency: s.currency === "PKR" ? "PKR" : undefined,
          price: String(onSale(product) ? product.salePrice : product.price),
          availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        } : undefined,
      }
    : { "@context": "https://schema.org", "@type": "Organization", name: brandName, slogan: s.brand.tagline };
  useSeo(seoTitle, seoDesc, ld);

  return (
    <div className="sf">
      {bar && <Announce a={s.announce} onClose={() => setBar(false)} />}
      <Header s={s} count={count} openCart={() => setPanel("cart")} openSearch={() => setPanel("search")} openMenu={() => setPanel("menu")} />
      {pid ? (
        <ProductPage id={pid} s={s} add={add} wishes={wishes} toggleWish={toggleWish} />
      ) : (
        <>
          <Banners s={s} />
          <Categories s={s} />
          <PromoBanners s={s} />
          <Collection s={s} hash={filter} add={add} wishes={wishes} toggleWish={toggleWish} />
          <Story s={s} />
        </>
      )}
      <Footer s={s} />
      {panel === "cart" && <Cart s={s} cart={cart} setCart={setCart} onClose={() => setPanel("")} />}
      {panel === "search" && <Search s={s} onClose={() => setPanel("")} />}
      {panel === "menu" && <MenuSheet s={s} onClose={() => setPanel("")} />}
      {!pid && <nav className="sf-mobile-dock" aria-label="Quick links">
        <A href="#" aria-label="Home"><span aria-hidden="true">⌂</span><small>Home</small></A>
        <A href="#collection" aria-label="Shop perfumes"><span aria-hidden="true">◇</span><small>Shop</small></A>
        <A className="sf-dock-whatsapp" href={"https://wa.me/" + String(s.contact.whatsapp || "").replace(/\D/g, "")} target="_blank" rel="noopener" aria-label="Order on WhatsApp"><span aria-hidden="true">↗</span> WhatsApp</A>
        <button onClick={() => setPanel("cart")} aria-label={"Open bag, " + count + " items"}><span aria-hidden="true">▢</span><small>Bag ({count})</small></button>
      </nav>}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
