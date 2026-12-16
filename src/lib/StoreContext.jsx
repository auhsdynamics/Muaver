import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase.js";
import { SEED_SETTINGS, SEED_PRODUCTS } from "../data/seed.js";

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

/* Loads the website content live from Firestore.
   Until the first "Publish changes" in the admin dashboard (or when Firebase is not set up),
   the sample content from src/data/seed.js is shown. */
export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(SEED_SETTINGS);
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(!db);

  useEffect(() => {
    if (!db) return;
    const u1 = onSnapshot(doc(db, "settings", "site"), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setSettings({
          ...SEED_SETTINGS,
          ...data,
          brand: { ...SEED_SETTINGS.brand, ...(data.brand || {}) },
          intro: { ...SEED_SETTINGS.intro, ...(data.intro || {}) },
        });
        setLive(true);
      }
      setReady(true);
    }, () => setReady(true));
    const u2 = onSnapshot(collection(db, "products"), (snap) => {
      if (!snap.empty) {
        const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
        list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
        setProducts(list);
      }
    }, () => {});
    return () => { u1(); u2(); };
  }, []);

  const value = { settings, products, live, ready, site: { ...settings, products } };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
