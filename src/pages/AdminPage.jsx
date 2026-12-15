import React, { useState, useEffect, useMemo } from "react";
import { doc, collection, writeBatch } from "firebase/firestore";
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

function Login({ login, error }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await login(email.trim(), pw); } catch (er) { setErr("Wrong email or password."); }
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
  const { settings, products, ready } = useStore();
  const { user, isAdmin, ready: authReady, login, logout } = useAuth();
  const [draft, setDraft] = useState(null);
  const [base, setBase] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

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
        setBase(clone(draft));
        say("Demo published locally. Refreshing or reopening the browser resets demo changes.");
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
      say(e && e.code === "permission-denied" ? "Permission denied. Check the Firestore rules and the admins document." : "Could not publish. Please try again.", true);
    }
    setBusy(false);
  };

  if (!authReady) return <Gate title="Loading..."><p className="hint">Checking your sign in.</p></Gate>;
  if (!user) return <Login login={login} />;
  if (!isAdmin) {
    return (
      <Gate title="This account is not an admin">
        <p className="hint">Signed in as {user.email}. To make this account an admin, create a document in Firestore at <b>admins/{user.uid}</b> (any field), then reload this page.</p>
        <button className="btn ghost" onClick={logout}>Sign out</button>
      </Gate>
    );
  }
  if (!draft) return <Gate title="Loading..."><p className="hint">Loading your store content.</p></Gate>;

  return (
    <>
      <AdminShell s={draft} upd={upd} dirty={dirty} publish={publish} discard={() => setDraft(clone(base))} canEdit={true} busy={busy} />
      <button className="btn ghost small" onClick={logout} style={{ position: "fixed", right: 16, bottom: "calc(16px + env(safe-area-inset-bottom,0px))", zIndex: 50, background: "var(--navy-900)" }}>Sign out</button>
      {toast && <div className={"toast" + (toast.err ? " err" : "")} role="status">{toast.t}</div>}
    </>
  );
}
