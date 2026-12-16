import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const money = (n, cur) => (cur || "PKR") + " " + Number(n || 0).toLocaleString("en-PK");
export const onSale = (p) => p?.saleEnabled !== false && Number(p?.salePrice) > 0 && Number(p.salePrice) < Number(p?.price);
export const soldOut = (p) => !(p.stock > 0);
export const uid = (x) => x + Date.now().toString(36) + Math.floor(Math.random() * 99);
export const pct = (p) => Math.round((1 - p.salePrice / p.price) * 100);

export function waLink(num, text) {
  return "https://wa.me/" + String(num || "").replace(/\D/g, "") + "?text=" + encodeURIComponent(text);
}

/* "*word*" in a title shows the word in gold italic */
export function Em({ text }) {
  return String(text || "").split("*").map((t, i) => (i % 2 ? <em key={i}>{t}</em> : <span key={i}>{t}</span>));
}

/* product / banner picture, with a gold "M" placeholder when there is no image */
export function Pic({ src, label, style }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  if (src && !bad) return <img src={src} alt={label || ""} style={style} loading="lazy" onError={() => setBad(true)} />;
  return <div className="mono"><b>M</b>{label && <span>{label}</span>}</div>;
}

/* Maps the short links used in the content (#collection, #product-p1 ...) to real page paths */
export function hashToPath(h) {
  if (!h) return "/";
  if (h === "admin") return "/admin";
  if (h.indexOf("product-") === 0) return "/product/" + h.slice(8);
  if (h === "collection") return "/collection";
  if (h === "sale" || h === "limited" || h.indexOf("cat-") === 0) return "/collection/" + h;
  if (h === "story" || h === "contact") return "/#" + h;
  return "/";
}

/* Link component: "#..." hrefs become real routes, everything else stays a normal link */
export function A({ href, onClick, ...rest }) {
  const nav = useNavigate();
  if (typeof href === "string" && href.charAt(0) === "#") {
    const to = hashToPath(href.slice(1));
    return (
      <a
        href={to}
        {...rest}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
          e.preventDefault();
          if (onClick) onClick(e);
          nav(to);
        }}
      />
    );
  }
  return <a href={href} onClick={onClick} {...rest} />;
}

/* page title, meta description and (optional) structured data */
export function useSeo(title, description, jsonLd) {
  useEffect(() => {
    if (title) document.title = title;
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement("meta"); m.name = "description"; document.head.appendChild(m); }
    if (description) m.setAttribute("content", description);
    let s = document.getElementById("ld-json");
    if (jsonLd) {
      if (!s) { s = document.createElement("script"); s.type = "application/ld+json"; s.id = "ld-json"; document.head.appendChild(s); }
      s.textContent = JSON.stringify(jsonLd);
    } else if (s) s.remove();
  }, [title, description, JSON.stringify(jsonLd || null)]);
}

export function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage may be blocked */ }
}
