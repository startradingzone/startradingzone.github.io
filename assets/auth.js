// ============================================================
// Star Trading Charts — Login / Sign Up (Firebase Auth)
// ------------------------------------------------------------
// SETUP: Neeche FIREBASE_CONFIG mein apni Firebase values paste karein.
// Firebase Console > Project settings > Your apps > Web app > SDK setup
// se ye values milti hain. Ye values password NAHI hain, website code
// mein public hoti hain — share karna safe hai.
// Jab tak placeholder values hain, login system "setup pending"
// notice dikhayega aur koi page lock nahi hoga.
// ============================================================
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCLPavHDHBTjSzFhwp3dRr_R82jN1KMy-s",
  authDomain: "star-trading-zone.firebaseapp.com",
  projectId: "star-trading-zone",
  storageBucket: "star-trading-zone.firebasestorage.app",
  messagingSenderId: "954230935119",
  appId: "1:954230935119:web:5c2230f958c069de73e43a"
};

export const isConfigured = !Object.values(FIREBASE_CONFIG).some(
  (v) => typeof v !== "string" || v.startsWith("PASTE_")
);

// Master (admin) account — sirf ye email /admin/ dashboard khol sakta hai.
export const MASTER_EMAIL = "u8010623@gmail.com";

const SDK = "https://www.gstatic.com/firebasejs/10.12.2";
let authPromise = null;

async function getAuth() {
  if (!isConfigured) return null;
  if (!authPromise) {
    authPromise = (async () => {
      const { initializeApp } = await import(`${SDK}/firebase-app.js`);
      const authMod = await import(`${SDK}/firebase-auth.js`);
      const app = initializeApp(FIREBASE_CONFIG);
      return { app, auth: authMod.getAuth(app), mod: authMod };
    })();
  }
  return authPromise;
}

// Firestore access for admin dashboard + visit tracking.
// Returns { app, db, fs } or null in placeholder mode.
export async function getDb() {
  if (!isConfigured) return null;
  const { app } = await getAuth();
  const fs = await import(`${SDK}/firebase-firestore.js`);
  return { app, db: fs.getFirestore(app), fs };
}

// Best-effort: users/{uid} doc mein emailVerified flag update karein
// taake master dashboard par verified/unverified count sahi aaye.
async function markEmailVerified(user) {
  try {
    const got = await getDb();
    if (!got) return;
    const { db, fs } = got;
    await fs.setDoc(fs.doc(db, "users", user.uid),
      { email: user.email || "", emailVerified: true }, { merge: true });
  } catch (e) { /* dashboard count best-effort hai */ }
}

// Calls cb(user|null) whenever login state changes.
// In placeholder mode cb(null) is called once with configured=false.
export async function onUser(cb) {
  if (!isConfigured) { cb(null, false); return () => {}; }
  const { auth, mod } = await getAuth();
  return mod.onAuthStateChanged(auth, (user) => cb(user, true));
}

export async function signUp(name, email, password, profile = {}) {
  const { app, auth, mod } = await getAuth();
  const cred = await mod.createUserWithEmailAndPassword(auth, email, password);
  if (name) {
    try { await mod.updateProfile(cred.user, { displayName: name }); } catch (e) { /* name optional */ }
  }
  // Save the member profile in Firestore: users/{uid}.
  // If Firestore is not enabled yet or the write fails, signup must
  // still succeed — profile saving is best-effort, never a blocker.
  try {
    const fs = await import(`${SDK}/firebase-firestore.js`);
    const db = fs.getFirestore(app);
    await fs.setDoc(fs.doc(db, "users", cred.user.uid), {
      name: name || "",
      email: cred.user.email || email,
      dateOfBirth: profile.dateOfBirth || "",
      country: profile.country || "",
      city: profile.city || "",
      provider: "email",
      emailVerified: false,
      createdAt: fs.serverTimestamp()
    }, { merge: true });
  } catch (e) {
    console.warn("Profile save failed (signup still complete):", e);
  }
  // Email verification lazmi hai: account tabhi active hoga jab
  // user email mein aaye verification link par click karega.
  try {
    await mod.sendEmailVerification(cred.user, {
      url: "https://startradingzone.github.io/login/",
      handleCodeInApp: false
    });
  } catch (e) {
    console.warn("Verification email send failed:", e);
  }
  return cred.user;
}

// Dobara verification email bhejein (signed-in user ke liye).
export async function resendVerification() {
  const { auth, mod } = await getAuth();
  const user = auth.currentUser;
  if (!user) throw Object.assign(new Error("no user"), { code: "auth/user-not-found" });
  await mod.sendEmailVerification(user, {
    url: "https://startradingzone.github.io/login/",
    handleCodeInApp: false
  });
}

// User data fresh reload karke check karein email verify hua ya nahi.
// Returns true/false; signed-out ho to false.
export async function checkEmailVerified() {
  const { auth } = await getAuth();
  const user = auth.currentUser;
  if (!user) return false;
  await user.reload();
  const verified = !!auth.currentUser.emailVerified;
  if (verified) await markEmailVerified(auth.currentUser);
  return verified;
}

export async function signIn(email, password) {
  const { auth, mod } = await getAuth();
  const cred = await mod.signInWithEmailAndPassword(auth, email, password);
  if (cred.user.emailVerified) await markEmailVerified(cred.user);
  return cred.user;
}

// Continue with Google (popup). Google accounts ka email Google ki
// taraf se pehle hi verified hota hai, is liye alag verification
// email ki zaroorat nahi. Pehli dafa profile Firestore mein save
// hota hai (name/email; dateOfBirth/country/city khaali — user
// baad mein de sakta hai). Profile save best-effort hai, fail ho
// to bhi login complete hoga.
export async function signInWithGoogle() {
  const { app, auth, mod } = await getAuth();
  const provider = new mod.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await mod.signInWithPopup(auth, provider);
  try {
    const fs = await import(`${SDK}/firebase-firestore.js`);
    const db = fs.getFirestore(app);
    const ref = fs.doc(db, "users", cred.user.uid);
    const snap = await fs.getDoc(ref);
    if (!snap.exists()) {
      await fs.setDoc(ref, {
        name: cred.user.displayName || "",
        email: cred.user.email || "",
        dateOfBirth: "",
        country: "",
        city: "",
        provider: "google",
        emailVerified: !!cred.user.emailVerified,
        createdAt: fs.serverTimestamp()
      });
    } else if (cred.user.emailVerified && snap.data().emailVerified !== true) {
      await fs.setDoc(ref, { emailVerified: true }, { merge: true });
    }
  } catch (e) {
    console.warn("Google profile save failed (login still complete):", e);
  }
  return cred.user;
}

export async function signOutUser() {
  const { auth, mod } = await getAuth();
  await mod.signOut(auth);
}

export async function resetPassword(email) {
  const { auth, mod } = await getAuth();
  await mod.sendPasswordResetEmail(auth, email);
}

// Friendly error messages (easy English / Roman Urdu mix)
export function friendlyError(err) {
  const code = (err && err.code) || "";
  const map = {
    "auth/invalid-email": "Email sahi nahi hai. Please check your email.",
    "auth/missing-password": "Password likhein. / Please enter your password.",
    "auth/weak-password": "Password kamzor hai. Kam se kam 6 characters ka password rakhein.",
    "auth/email-already-in-use": "Ye email pehle se registered hai. Sign In karein.",
    "auth/invalid-credential": "Email ya password galat hai. Dobara check karein.",
    "auth/wrong-password": "Password galat hai. Dobara try karein.",
    "auth/user-not-found": "Is email ka account nahi mila. Pehle Sign Up karein.",
    "auth/user-disabled": "Ye account band (disabled) hai. Admin se rabta karein.",
    "auth/too-many-requests": "Bohat zyada tries ho gayi hain. Thodi der baad try karein.",
    "auth/network-request-failed": "Internet problem hai. Connection check karke dobara try karein.",
    "auth/unauthorized-domain": "Website domain Firebase mein authorized nahi hai. Admin setup check karein.",
    "auth/popup-closed-by-user": "Google login window band kar di gayi. Dobara try karein.",
    "auth/cancelled-popup-request": "Google login cancel ho gaya. Dobara try karein.",
    "auth/popup-blocked": "Browser ne Google login window rok di. Popup allow karke dobara try karein.",
    "auth/operation-not-allowed": "Google login abhi enable nahi hai. Email aur password se login karein.",
    "auth/account-exists-with-different-credential": "Ye email pehle se email/password account mein hai. Email aur password se Sign In karein."
  };
  return map[code] || "Kuch problem ho gayi. Dobara try karein. (" + (code || "unknown") + ")";
}

// Only allow safe same-site redirect targets like "/ict-smc-signals/"
export function safeNext(raw, fallback = "/ict-smc-signals/") {
  if (typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return fallback;
}

// Protect a page: redirect to /login/?next=<this page> if not signed in
// or email not verified. Site-wide guard — har public page par ye call
// hoti hai (login/admin pages ke ilawa). Page pehle se hidden hota hai
// (head mein chhoti inline script), verified user par hi reveal hota hai
// taake signed-out visitor ko content ki jhalak bhi na mile.
// Placeholder mode: no lock — page reveal + banner (if given).
export async function guardPage({ bannerEl = null, userEl = null, logoutBtn = null, showUser = true } = {}) {
  const reveal = () => { document.documentElement.style.visibility = ""; };
  if (!isConfigured) {
    reveal();
    if (bannerEl) {
      bannerEl.hidden = false;
      bannerEl.innerHTML = "🔐 <b>Login system setup pending.</b> Abhi ye page sab ke liye open hai. " +
        "Firebase setup complete hote hi sirf login walay users isay use kar sakenge.";
    }
    return;
  }
  document.documentElement.style.visibility = "hidden";
  const next = encodeURIComponent(location.pathname + location.search);
  let reloadTried = false;
  try {
    await onUser(async (user) => {
      if (!user) {
        location.replace("/login/?next=" + next);
        return;
      }
      if (!user.emailVerified) {
        // Ho sakta hai user ne doosri tab mein abhi verify kiya ho —
        // ek dafa fresh reload karke dobara check karein.
        let verifiedNow = false;
        if (!reloadTried) {
          reloadTried = true;
          try { verifiedNow = await checkEmailVerified(); } catch (e) { /* redirect hoga */ }
        }
        if (!verifiedNow) {
          location.replace("/login/?next=" + next + "&verify=1");
          return;
        }
        // Verify ho gaya — neeche user/logout dikha kar page khula rakhein.
      }
      reveal();
      if (showUser && userEl) {
        userEl.hidden = false;
        userEl.textContent = "👤 " + (user.displayName ? user.displayName + " · " : "") + user.email;
      }
      if (logoutBtn) {
        logoutBtn.hidden = false;
        logoutBtn.onclick = async () => {
          await signOutUser();
          location.replace("/login/?next=" + next);
        };
      }
      if (showUser && !userEl && !document.getElementById("stc-user-bar")) {
        // Slim top strip (page flow mein, header ke oopar) — content
        // par overlap NAHI karta, title hamesha saaf nazar aata hai.
        // Naam left, Logout right, mobile-first professional look.
        const bar = document.createElement("div");
        bar.id = "stc-user-bar";
        bar.style.cssText = "position:sticky;top:0;z-index:99999;display:flex;gap:10px;align-items:center;justify-content:space-between;box-sizing:border-box;width:100%;background:rgba(255,255,255,.97);border-bottom:1px solid rgba(3,105,161,.45);padding:4px 12px;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;font-size:.8rem;color:#0369a1";
        const label = document.createElement("span");
        label.textContent = "👤 " + (user.displayName || user.email || "");
        label.title = user.email || "";
        label.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;font-weight:600";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "Logout";
        btn.style.cssText = "background:#0284c7;color:#142033;border:0;border-radius:999px;padding:3px 11px;font-weight:700;cursor:pointer;font-size:.78rem;line-height:1.3;flex:none;font-family:inherit";
        btn.onclick = async () => {
          await signOutUser();
          location.replace("/login/?next=" + next);
        };
        bar.append(label, btn);
        document.body.prepend(bar);
      }
    });
  } catch (e) {
    // Auth check fail ho to bhi page open na karein — login par bhejein.
    location.replace("/login/?next=" + next);
  }
}

// ------------------------------------------------------------
// Signal email alert queue (Firestore `signalAlerts` collection)
// ------------------------------------------------------------
// Jab ICT/SMC signal page par naya BUY/SELL setup bane, page yahan
// se ek "pending" alert doc likhta hai. Email API key public website
// mein NAHI rakhi ja sakti, is liye email page khud nahi bhejta —
// peeche chalne wala sender (GitHub Actions cron, har 5 minute)
// pending alerts uthata hai, setup dobara verify karta hai, phir sab
// verified members ko email bhej kar doc ko "sent" mark karta hai.
// Yani page khula ho to detection foran queue mein chali jati hai,
// lekin email sender ke agle run par jati hai (aam tor par kuch
// minute). Secondon mein email ke liye paid server / Firebase Blaze
// chahiye hoga.
//
// Dedupe: doc ID setup ki pehchan (dedupeKey) se banti hai aur
// Firestore rules sirf "create" allow karti hain (update sirf
// master), is liye wohi setup dusri dafa likhne ki koshish fail ho
// jati hai — chahe kitne hi members ke page khule hon, ek setup ka
// ek hi alert banta hai.
// Returns {queued:true} ya {queued:false, reason} — kabhi throw nahi
// karta, taake signal page kabhi na ruke.
export async function queueSignalAlert(payload) {
  try {
    if (!payload || (payload.status !== "BUY" && payload.status !== "SELL")) {
      return { queued: false, reason: "not-a-signal" };
    }
    const { auth } = await getAuth();
    const user = auth && auth.currentUser;
    if (!user || !user.emailVerified) return { queued: false, reason: "not-verified" };
    const got = await getDb();
    if (!got) return { queued: false, reason: "not-configured" };
    const { db, fs } = got;
    const docId = String(payload.dedupeKey || "").replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 300);
    if (!docId) return { queued: false, reason: "no-key" };
    await fs.setDoc(fs.doc(db, "signalAlerts", docId), {
      status: "pending",
      source: "signal-page",
      dedupeKey: String(payload.dedupeKey),
      symbolKey: String(payload.symbolKey || ""),
      symbolLabel: String(payload.symbolLabel || ""),
      feed: String(payload.feed || ""),
      timeframe: String(payload.timeframe || ""),
      direction: payload.status,
      price: Number(payload.price),
      entry: Number(payload.entry),
      entryLo: Number(payload.entryLo),
      entryHi: Number(payload.entryHi),
      sl: Number(payload.sl),
      tp: Number(payload.tp),
      risk: Number(payload.risk),
      rr: 2,
      zone: String(payload.zone || ""),
      zonePct: Number(payload.zonePct),
      sweepTime: Number(payload.sweepTime || 0),
      checks: (payload.checks || []).slice(0, 4).map((c) => ({
        ok: !!c.ok, label: String(c.label || ""), detail: String(c.detail || "")
      })),
      createdBy: user.uid,
      detectedAt: fs.serverTimestamp()
    });
    return { queued: true, docId };
  } catch (e) {
    // Aam wajah: wohi setup pehle se queue mein hai (rules update
    // allow nahi kartin), ya rules abhi publish nahi huin.
    return { queued: false, reason: (e && e.code) || "write-failed" };
  }
}

// ------------------------------------------------------------
// Daily results (Firestore `dailyResults` collection)
// ------------------------------------------------------------
// Har trading method ka roz ka result (date PKT + method) ek doc
// mein save hota hai: doc ID "2026-12-28_gold-momentum".
// Page khulne par methods.js aaj ke sab methods ke results yahan
// bhejta hai; din ke andar trade band/open ho to wohi doc update
// ho jata hai (merge), is liye har date ka aakhri hisaab mehfooz
// rehta hai. Parhna sirf master (admin tab), likhna sirf verified
// member — rules mein fields/numbers ki sakht checking hai.
// Returns {saved:true} ya {saved:false, reason} — kabhi throw
// nahi karta, taake page kabhi na ruke.
export async function saveDailyResult(payload) {
  try {
    if (!payload || !payload.date || !payload.methodId) {
      return { saved: false, reason: "no-key" };
    }
    const { auth } = await getAuth();
    const user = auth && auth.currentUser;
    if (!user || !user.emailVerified) return { saved: false, reason: "not-verified" };
    const got = await getDb();
    if (!got) return { saved: false, reason: "not-configured" };
    const { db, fs } = got;
    const docId = (String(payload.date) + "_" + String(payload.methodId))
      .replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 200);
    await fs.setDoc(fs.doc(db, "dailyResults", docId), {
      date: String(payload.date),
      methodId: String(payload.methodId),
      methodName: String(payload.methodName || ""),
      symbol: String(payload.symbol || ""),
      chart: String(payload.chart || ""),
      timeframe: String(payload.timeframe || "4h"),
      total: Number(payload.total) || 0,
      profit: Number(payload.profit) || 0,
      loss: Number(payload.loss) || 0,
      open: Number(payload.open) || 0,
      netR: Math.round((Number(payload.netR) || 0) * 100) / 100,
      success: Number(payload.success) || 0,
      trades: (payload.trades || []).slice(0, 20).map((t) => ({
        time: String(t.time || ""),
        direction: t.direction === "BUY" ? "BUY" : "SELL",
        chart: String(t.chart || ""),
        symbol: String(t.symbol || ""),
        timeframe: String(t.timeframe || ""),
        entry: Number(t.entry) || 0,
        sl: Number(t.sl) || 0,
        tp: Number(t.tp) || 0,
        r: Math.round((Number(t.r) || 0) * 100) / 100,
        open: !!t.open
      })),
      updatedBy: user.uid,
      updatedAt: fs.serverTimestamp()
    }, { merge: true });
    return { saved: true, docId };
  } catch (e) {
    return { saved: false, reason: (e && e.code) || "write-failed" };
  }
}
