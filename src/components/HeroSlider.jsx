import React, { useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { mountHero } from "../lib/heroEngine.js";
import { money, onSale, pct } from "../lib/helpers.jsx";

/* Builds the slider from settings.hero.slides + the products they point to. */
export function heroSlides(s) {
  const h = s.hero;
  if (!h || !h.enabled) return [];
  return (h.slides || []).map((sl) => {
    const p = s.products.find((x) => x.id === sl.productId);
    if (!p) return null;
    const sale = onSale(p);
    const badge = sale ? "Sale −" + pct(p) + "%" : p.limited ? "Limited edition" : p.isNew ? "New" : "";
    return {
      id: p.id, name: p.name, word: sl.word || p.name.split(" ").pop(), bg: sl.bg || "#6e2b35",
      liqA: sl.liqA || "#e8b04a", liqB: sl.liqB || "#7a3d0c", bottle: Number(sl.bottle) || 0, art: Number(sl.art) || 0,
      badge, sizeText: p.size, priceText: money(sale ? p.salePrice : p.price, s.currency), oldText: sale ? money(p.price, s.currency) : "",
    };
  }).filter(Boolean);
}

export default function HeroSlider({ s }) {
  const ref = useRef(null);
  const nav = useNavigate();
  const slides = useMemo(() => heroSlides(s), [JSON.stringify(s.hero), JSON.stringify(s.products.map((p) => [p.id, p.name, p.price, p.salePrice, p.size, p.limited, p.isNew])), s.currency]);
  useEffect(() => {
    if (!ref.current || !slides.length) return;
    return mountHero(ref.current, slides, { autoplay: s.hero.autoplay !== false, seconds: s.hero.seconds || 2.6, onShop: (id) => nav("/product/" + id) });
  }, [slides]);
  if (!slides.length) return null;
  return <section className="hs" ref={ref} aria-roledescription="carousel" aria-label="Featured fragrances" />;
}
