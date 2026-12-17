import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, collection, onSnapshot } from "firebase/firestore";
import { db, demoMode } from "../firebase.js";
import { SEED_SETTINGS, SEED_PRODUCTS } from "../data/seed.js";

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

const LOCAL_STORE_KEY = "muaver-store-content-v1";
const clone = (value) => JSON.parse(JSON.stringify(value));
const mergeSettings = (data = {}) => ({
  ...SEED_SETTINGS,
  ...data,
  brand: { ...SEED_SETTINGS.brand, ...(data.brand || {}) },
  intro: { ...SEED_SETTINGS.intro, ...(data.intro || {}) },
  announce: { ...SEED_SETTINGS.announce, ...(data.announce || {}) },
  slider: { ...SEED_SETTINGS.slider, ...(data.slider || {}) },
  story: { ...SEED_SETTINGS.story, ...(data.story || {}) },
  contact: { ...SEED_SETTINGS.contact, ...(data.contact || {}) },
  seo: { ...SEED_SETTINGS.seo, ...(data.seo || {}) },
});

function readLocalStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_STORE_KEY) || "null");
    return saved ? { settings: mergeSettings(saved.settings), products: saved.products || [] } : null;
  } catch { return null; }
}

/* Loads the website content live from Firestore.
   Until the first "Publish changes" in the admin dashboard (or when Firebase is not set up),
   the sample content from src/data/seed.js is shown. */
export function StoreProvider({ children }) {
  const [initialLocal] = useState(() => demoMode ? readLocalStore() : null);
  const [settings, setSettings] = useState(initialLocal?.settings || SEED_SETTINGS);
  const [products, setProducts] = useState(initialLocal?.products || SEED_PRODUCTS);
  const [live, setLive] = useState(Boolean(initialLocal));
  const [ready, setReady] = useState(!db);
  const [dataError, setDataError] = useState("");

  const saveLocalStore = (next) => {
    const { products: nextProducts, ...nextSettings } = next;
    const merged = { settings: mergeSettings(nextSettings), products: clone(nextProducts || []) };
    localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(merged));
    setSettings(merged.settings);
    setProducts(merged.products);
    setLive(true);
    window.dispatchEvent(new Event("muaver-store-updated"));
  };

  useEffect(() => {
    if (!db) return;
    let settingsResult = null;
    let productsResult = null;
    let settingsFailed = false;
    let productsFailed = false;
    const applySnapshots = () => {
      if (settingsResult === null || productsResult === null) return;
      const hasPublishedSettings = settingsResult.exists;
      setSettings(mergeSettings(hasPublishedSettings ? settingsResult.data() : {}));
      const list = productsResult.docs.map((d) => ({ ...d.data(), id: d.id }));
      list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      setProducts(productsResult.empty && !hasPublishedSettings ? SEED_PRODUCTS : list);
      setLive(hasPublishedSettings);
      setDataError(settingsFailed || productsFailed ? "Could not load all store data from Firebase. Check the Firebase project, connection, and Firestore rules." : "");
      setReady(true);
    };
    const u1 = onSnapshot(doc(db, "settings", "site"), (snap) => {
      settingsResult = snap;
      applySnapshots();
    }, () => { settingsFailed = true; settingsResult = { exists: false }; applySnapshots(); });
    const u2 = onSnapshot(collection(db, "products"), (snap) => {
      productsResult = snap;
      applySnapshots();
    }, () => { productsFailed = true; productsResult = { docs: [], empty: true }; applySnapshots(); });
    return () => { u1(); u2(); };
  }, []);

  useEffect(() => {
    if (!demoMode) return;
    const refresh = () => {
      const saved = readLocalStore();
      if (saved) { setSettings(saved.settings); setProducts(saved.products); setLive(true); }
    };
    window.addEventListener("muaver-store-updated", refresh);
    return () => window.removeEventListener("muaver-store-updated", refresh);
  }, []);

  const value = { settings, products, live, ready, dataError, saveLocalStore, site: { ...settings, products } };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
