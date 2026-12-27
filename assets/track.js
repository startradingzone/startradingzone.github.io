// ============================================================
// Star Trading Charts — Visit tracking (master dashboard ke liye)
// ------------------------------------------------------------
// Har page load par Firestore "visits" collection mein ek doc:
// { page, timestamp, referrer, userAgent, uid }
// uid login user ka hota hai, warna "guest". IP address client
// side se nahi milta, is liye save nahi hota.
// Best-effort hai: fail ho jaye to page par koi asar nahi padta.
// ============================================================
import { isConfigured, onUser, getDb } from "/assets/auth.js";

(async () => {
  try {
    if (!isConfigured || window.__stcTracked) return;
    window.__stcTracked = true;

    // Login state ka thoda wait karein taake uid mil jaye;
    // 1.5 second mein na mile to guest count hoga.
    const uid = await new Promise((resolve) => {
      let done = false;
      const finish = (v) => { if (!done) { done = true; resolve(v); } };
      setTimeout(() => finish("guest"), 1500);
      onUser((user) => finish(user ? user.uid : "guest")).catch(() => finish("guest"));
    });

    const got = await getDb();
    if (!got) return;
    const { db, fs } = got;
    await fs.addDoc(fs.collection(db, "visits"), {
      page: location.pathname,
      timestamp: fs.serverTimestamp(),
      referrer: (document.referrer || "").slice(0, 200),
      userAgent: (navigator.userAgent || "").slice(0, 160),
      uid
    });
  } catch (e) {
    // Tracking fail ho to chup chaap ignore — page kabhi block nahi hoga.
  }
})();
