import React, { useState, useEffect } from "react";
import { useStore } from "../lib/StoreContext.jsx";
import { useAuth } from "../lib/AuthContext.jsx";
import { useSeo, load, save, money, onSale } from "../lib/helpers.jsx";
import {
  Announce, Header, MenuSheet, Search, Banners, Categories, Collection,
  ProductPage, Cart, Story, Footer, slug,
} from "./Storefront.jsx";

export default function Store({ filter = "", pid = null }) {
  const { site: s } = useStore();
  const { isAdmin } = useAuth();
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
    setToast(p.name + " added to your bag");
    setTimeout(() => setToast(""), 1800);
  };
  const count = cart.reduce((a, c) => a + c.qty, 0);

  // ---- SEO ----
  const product = pid ? s.products.find((p) => p.id === pid) : null;
  const seoTitle = product ? product.name + " | " + s.brand.name : s.seo.title;
  const seoDesc = product
    ? (product.description + " " + [product.top, product.heart, product.base].filter(Boolean).join(", ") + ". " + s.brand.name + " " + product.size + ".").slice(0, 160)
    : s.seo.description;
  const ld = product
    ? {
        "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description,
        image: product.image ? [product.image] : undefined, brand: { "@type": "Brand", name: s.brand.name },
        offers: {
          "@type": "Offer", priceCurrency: s.currency === "PKR" ? "PKR" : undefined,
          price: String(onSale(product) ? product.salePrice : product.price),
          availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        },
      }
    : { "@context": "https://schema.org", "@type": "Organization", name: s.brand.name, slogan: s.brand.tagline };
  useSeo(seoTitle, seoDesc, ld);

  return (
    <div className="sf">
      {bar && <Announce a={s.announce} onClose={() => setBar(false)} />}
      <Header s={s} count={count} openCart={() => setPanel("cart")} openSearch={() => setPanel("search")} openMenu={() => setPanel("menu")} canEdit={isAdmin} />
      {pid ? (
        <ProductPage id={pid} s={s} add={add} wishes={wishes} toggleWish={toggleWish} />
      ) : (
        <>
          <Banners s={s} />
          <Categories s={s} />
          <Collection s={s} hash={filter} add={add} wishes={wishes} toggleWish={toggleWish} />
          <Story s={s} />
        </>
      )}
      <Footer s={s} />
      {panel === "cart" && <Cart s={s} cart={cart} setCart={setCart} onClose={() => setPanel("")} />}
      {panel === "search" && <Search s={s} onClose={() => setPanel("")} />}
      {panel === "menu" && <MenuSheet s={s} onClose={() => setPanel("")} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
