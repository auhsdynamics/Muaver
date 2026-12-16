import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db, demoMode } from "../firebase.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

/* A signed-in user is an admin only if a document exists at admins/<uid> in Firestore.
   You create that document once, by hand, in the Firebase console (see README.md). */
export function AuthProvider({ children }) {
  const demoUser = { uid: "local-demo-admin", email: "demo@muaver.local", displayName: "Local Demo Admin" };
  const [user, setUser] = useState(demoMode ? demoUser : null);
  const [isAdmin, setIsAdmin] = useState(demoMode);
  const [ready, setReady] = useState(demoMode);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (demoMode) return;
    if (!auth) return;
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthError("");
      if (!u) { setIsAdmin(false); setReady(true); return; }
      try {
        const snap = await getDoc(doc(db, "admins", u.uid));
        setIsAdmin(snap.exists());
      } catch (e) { setIsAdmin(false); setAuthError(e?.code || "firestore/admin-check-failed"); }
      setReady(true);
    });
  }, []);

  const login = (email, password) => {
    if (demoMode) {
      setUser(demoUser);
      setIsAdmin(true);
      setReady(true);
      return Promise.resolve(demoUser);
    }
    return signInWithEmailAndPassword(auth, email, password);
  };
  const logout = () => {
    if (demoMode) {
      setUser(null);
      setIsAdmin(false);
      setReady(true);
      return Promise.resolve();
    }
    return signOut(auth);
  };
  return <Ctx.Provider value={{ user, isAdmin, ready, authError, login, logout }}>{children}</Ctx.Provider>;
}
