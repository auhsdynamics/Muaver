import React, { useEffect, Suspense, lazy } from "react";
import { Routes, Route, useLocation, useParams, Navigate } from "react-router-dom";
import Store from "./components/Store.jsx";
import LuxuryIntro from "./components/LuxuryIntro.jsx";
import { useStore } from "./lib/StoreContext.jsx";
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));

function Collection() {
  const { f } = useParams();
  return <Store filter={f || ""} />;
}
function Product() {
  const { id } = useParams();
  return <Store pid={id} />;
}

/* scrolls to the right place after every page change */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const t = setTimeout(() => {
      const id = hash ? hash.slice(1) : pathname.indexOf("/collection") === 0 ? "collection" : "";
      const el = id && document.getElementById(id);
      if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
    }, 40);
    return () => clearTimeout(t);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const location = useLocation();
  const { site, ready } = useStore();
  return (
    <>
      <ScrollManager />
      {ready && <LuxuryIntro settings={site} initiallyOnHome={location.pathname === "/"} />}
      <Routes>
        <Route path="/" element={<Store />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/collection/:f" element={<Collection />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/admin" element={<Suspense fallback={null}><AdminPage /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
