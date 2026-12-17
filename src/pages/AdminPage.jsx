import React, { useState, useEffect, useMemo } from "react";
import { doc, collection, writeBatch, onSnapshot, query, orderBy, limit, updateDoc, serverTimestamp } from "firebase/firestore";
import { db, configured, demoMode } from "../firebase.js";
import { useStore } from "../lib/StoreContext.jsx";
import { useAuth } from "../lib/AuthContext.jsx";
import { AdminShell } from "../components/AdminShell.jsx";

const clone = (o) => JSON.parse(JSON.stringify(o));

function Gate({ title, children }) {
  return (
    <div className="gate"><div className="panel">
      <h3>{title}</h3>
      {children}
    </div></div>
  );
}

function authErrorMessage(code) {
  if (code === "auth/unauthorized-domain") return "This deployed domain is not authorized in Firebase. Add it under Authentication → Settings → Authorized domains, then reload.";
  if (code === "auth/operation-not-allowed") return "Email/password sign-in is disabled. Enable it under Firebase Authentication → Sign-in method.";
  if (["auth/invalid-credential", "auth/user-not-found", "auth/wrong-password", "auth/invalid-email"].includes(code)) return "Email or password is incorrect. Check the Firebase Authentication user account.";
  if (code === "auth/network-request-failed") return "Could not reach Firebase. Check the connection and try again.";
  if (code === "auth/too-many-requests") return "Firebase temporarily blocked sign-in attempts. Wait a little, then try again.";
  if (code === "auth/invalid-api-key" || code === "auth/api-key-not-valid") return "The deployed app has an invalid Firebase web configuration. Check the VITE_FIREBASE_* build variables.";
  return "Firebase sign-in failed (" + (code || "unknown error") + "). Check the Firebase configuration and try again.";
}

function Login({ login, error }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await login(email.trim(), pw); } catch (er) { setErr(authErrorMessage(er?.code)); }
    setBusy(false);
  };
  return (
    <Gate title="Admin sign in">
      <p className="hint">{demoMode ? "Local demo mode: enter any email and password to open the admin panel." : "Sign in with the admin account you created in Firebase."}</p>
      <form onSubmit={submit} style={{ display: "grid", gap: 12, textAlign: "left" }}>
        <label className="f">Email<input id="adm-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="f">Password<input id="adm-pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required /></label>
        {(err || error) && <small style={{ color: "var(--danger)" }}>{err || error}</small>}
        <button className="btn" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>
      <a className="btn ghost small" href="/">Back to the store</a>
    </Gate>
  );
}

export default function AdminPage() {
  const { settings, products, ready, dataError, saveLocalStore } = useStore();
  const { user, isAdmin, ready: authReady, authError, login, logout } = useAuth();
  const [draft, setDraft] = useState(null);
  const [base, setBase] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersError, setOrdersError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    const readLocalOrders = () => {
      try { setOrders(JSON.parse(localStorage.getItem("muaver-local-orders-v1") || "[]")); }
      catch { setOrders([]); }
    };
    if (demoMode) {
      readLocalOrders();
      window.addEventListener("muaver-orders-updated", readLocalOrders);
      return () => window.removeEventListener("muaver-orders-updated", readLocalOrders);
    }
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(100));
    return onSnapshot(q, (snap) => {
      setOrders(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
      setOrdersError("");
    }, (error) => setOrdersError("Could not load orders: " + (error?.code || "check orders Firestore rules")));
  }, [isAdmin]);

  // copy the live content into an editable draft once the admin is confirmed
  useEffect(() => {
    if (isAdmin && ready && !draft) {
      const d = clone({ ...settings, products });
      setDraft(d); setBase(clone(d));
    }
  }, [isAdmin, ready]);

  const dirty = useMemo(() => !!draft && JSON.stringify(draft) !== JSON.stringify(base), [draft, base]);
  const upd = (fn) => setDraft((cur) => { const d = clone(cur); fn(d); return d; });
  const say = (t, err) => { setToast({ t, err }); setTimeout(() => setToast(null), 4500); };

  const publish = async () => {
    setBusy(true);
    try {
      if (demoMode) {
        saveLocalStore(draft);
        setBase(clone(draft));
        say("Saved on this browser. Add Firebase configuration to sync changes across devices and customers.");
        setBusy(false);
        return;
      }
      const { products: list, ...site } = draft;
      const batch = writeBatch(db);
      batch.set(doc(db, "settings", "site"), site);
      const keep = new Set();
      list.forEach((p, i) => {
        keep.add(p.id);
        const { id, ...data } = p;
        batch.set(doc(db, "products", id), { ...data, order: i });
      });
      base.products.forEach((p) => { if (!keep.has(p.id)) batch.delete(doc(db, "products", p.id)); });
      await batch.commit();
      setBase(clone(draft));
      say("Published. Your website is updated.");
    } catch (e) {
      say(e && e.code === "permission-denied" ? "Permission denied. Check the Firestore rules and the admins document." : "Could not publish: " + (e?.code || e?.message || "check Firebase configuration and connection"), true);
    }
    setBusy(false);
  };

  const updateOrder = async (orderId, status) => {
    try {
      if (demoMode) {
        const next = orders.map((o) => o.id === orderId ? { ...o, status } : o);
        localStorage.setItem("muaver-local-orders-v1", JSON.stringify(next));
        setOrders(next);
        window.dispatchEvent(new Event("muaver-orders-updated"));
      } else {
        await updateDoc(doc(db, "orders", orderId), { status, updatedAt: serverTimestamp() });
      }
    } catch (error) { say("Could not update order: " + (error?.code || error?.message || "unknown error"), true); }
  };

  if (!authReady) return <Gate title="Loading..."><p className="hint">Checking your sign in.</p></Gate>;
  if (!user) return <Login login={login} />;
  if (!isAdmin) {
    return (
      <Gate title="This account is not an admin">
        {authError
          ? <p className="hint">Signed in as {user.email}, but Firebase could not verify admin access ({authError}). Confirm the deployed Firestore rules allow reading the signed-in user’s admin document.</p>
          : <p className="hint">Signed in as {user.email}. To grant access, create a Firestore document at <b>admins/{user.uid}</b> (any field), then reload this page.</p>}
        <button className="btn ghost" onClick={logout}>Sign out</button>
      </Gate>
    );
  }
  if (!draft) return <Gate title="Loading..."><p className="hint">Loading your store content.</p></Gate>;

  return (
    <>
      {(demoMode || dataError) && <div className="adm-notice" role="status">{dataError || "Firebase is not configured. Store changes and orders are saved only in this browser; configure Firebase to share them with customers and the admin panel across devices."}</div>}
      <AdminShell s={draft} upd={upd} dirty={dirty} publish={publish} discard={() => setDraft(clone(base))} canEdit={true} busy={busy} orders={orders} updateOrder={updateOrder} ordersError={ordersError} />
      <button className="btn ghost small" onClick={logout} style={{ position: "fixed", right: 16, bottom: "calc(16px + env(safe-area-inset-bottom,0px))", zIndex: 50, background: "var(--navy-900)" }}>Sign out</button>
      {toast && <div className={"toast" + (toast.err ? " err" : "")} role="status">{toast.t}</div>}
    </>
  );
}
