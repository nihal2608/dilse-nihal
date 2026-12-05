// Data save karne ki jagah: Firebase (asli tracking) ya localStorage (demo)
import { initializeApp } from "firebase/app";
import {
  getFirestore, collection, addDoc, updateDoc, doc, getDocs,
  deleteDoc, query, orderBy, serverTimestamp, onSnapshot,
} from "firebase/firestore";
import {
  getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut,
} from "firebase/auth";

const env = import.meta.env;
const cfg = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const isFirebase = Boolean(cfg.apiKey && cfg.projectId);
export const OWNER_NAME = env.VITE_OWNER_NAME || "Main";
// Aapka Instagram username (bina @) - visitor isi ko code DM karega
export const OWNER_IG = (env.VITE_OWNER_INSTAGRAM || "your_instagram").replace(/^@/, "");

let db, auth;
if (isFirebase) {
  const app = initializeApp(cfg);
  db = getFirestore(app);
  auth = getAuth(app);
}

const LS_KEY = "dilse_visits";
const readLocal = () => {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; }
};
const writeLocal = (rows) => {
  try { localStorage.setItem(LS_KEY, JSON.stringify(rows)); } catch { /* ignore */ }
};

function deviceInfo() {
  const ua = navigator.userAgent;
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad/i.test(ua) ? "iPhone/iPad"
    : /Windows/i.test(ua) ? "Windows" : /Mac/i.test(ua) ? "Mac" : "Other";
  const browser = /Instagram/i.test(ua) ? "Instagram app" : /Edg/i.test(ua) ? "Edge"
    : /Chrome/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : /Firefox/i.test(ua) ? "Firefox" : "Other";
  return `${os} · ${browser}`;
}

// Naya visitor aaya
export async function createVisit({ name, username, mode, gender }) {
  const verifyCode = makeCode();
  const base = {
    name, username, mode, gender,
    device: deviceInfo(),
    step: "verify",
    answers: {},
    proposal: null,
    noAttempts: 0,
    verifyCode,
    verified: false,
    verifiedAs: null,
  };
  if (isFirebase) {
    const ref = await addDoc(collection(db, "visits"), {
      ...base, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    return { id: ref.id, verifyCode };
  }
  const id = "v" + Date.now();
  const now = new Date().toISOString();
  writeLocal([{ id, ...base, createdAt: now, updatedAt: now }, ...readLocal()]);
  return { id, verifyCode };
}

// Verification code, jaise DIL-7K4P (confusing letters 0/O, 1/I hata diye)
function makeCode() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const buf = new Uint32Array(4);
  crypto.getRandomValues(buf);
  return "DIL-" + Array.from(buf, (n) => abc[n % abc.length]).join("");
}

// Visitor apni entry ko live dekhta hai: admin verify kare to turant pata chal jaye
export function watchVisit(id, cb) {
  if (!id) return () => {};
  if (isFirebase) {
    return onSnapshot(doc(db, "visits", id), (snap) => {
      if (snap.exists()) cb(snap.data());
    }, (e) => console.error(e));
  }
  // Demo: localStorage ko har 1.5 sec check karo (+ dusre tab ka storage event)
  const check = () => { const r = readLocal().find((x) => x.id === id); if (r) cb(r); };
  check();
  const t = setInterval(check, 1500);
  window.addEventListener("storage", check);
  return () => { clearInterval(t); window.removeEventListener("storage", check); };
}

// Visitor ka session (page refresh hone par wahi se shuru ho)
const ME_KEY = "dilse_me";
export const session = {
  get() { try { return JSON.parse(localStorage.getItem(ME_KEY)); } catch { return null; } },
  set(v) { try { localStorage.setItem(ME_KEY, JSON.stringify(v)); } catch { /* ignore */ } },
  clear() { try { localStorage.removeItem(ME_KEY); } catch { /* ignore */ } },
};

// Admin: DM match hone par verify / unverify
// verifiedAs = jis Instagram account se DM aaya (agar likhe hue username se alag ho)
export async function setVerified(id, verified, verifiedAs = null) {
  const patch = { verified, verifiedAs: verified ? verifiedAs : null };
  if (isFirebase) {
    await updateDoc(doc(db, "visits", id), { ...patch, verifiedAt: verified ? serverTimestamp() : null });
    return;
  }
  writeLocal(readLocal().map((r) => (r.id === id ? { ...r, ...patch } : r)));
}

// Visitor ki progress / jawab update
export async function updateVisit(id, username, patch) {
  if (!id) return;
  if (isFirebase) {
    await updateDoc(doc(db, "visits", id), { ...patch, username, updatedAt: serverTimestamp() });
    return;
  }
  writeLocal(readLocal().map((r) =>
    r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r));
}

export async function listVisits() {
  if (isFirebase) {
    console.log("Firebase Project:", cfg.projectId);
    console.log("Admin User:", auth.currentUser?.email);

    const visitsRef = collection(db, "visits");

    const snap = await getDocs(
      query(visitsRef, orderBy("createdAt", "desc"))
    );

    console.log("Firestore Documents:", snap.size);

    return snap.docs.map((d) => {
      const x = d.data();

      return {
        id: d.id,
        ...x,
        createdAt: x.createdAt?.toDate?.().toISOString() ?? null,
        updatedAt: x.updatedAt?.toDate?.().toISOString() ?? null,
      };
    });
  }

  return readLocal();
}

export async function removeVisit(id) {
  if (isFirebase) return deleteDoc(doc(db, "visits", id));
  writeLocal(readLocal().filter((r) => r.id !== id));
}


const ADMIN_EMAIL = (env.VITE_ADMIN_EMAIL || "nihal.ansh000@gmail.com")
  .trim()
  .toLowerCase();

export const adminAuth = {
  watch(cb) {
    if (!isFirebase) {
      cb(sessionStorage.getItem("dilse_admin") === "1");
      return () => {};
    }

    return onAuthStateChanged(
      auth,
      (user) => {
        const allowed =
          user?.email?.toLowerCase() === ADMIN_EMAIL;

        cb(Boolean(allowed));
      },
      (error) => {
        console.error("Admin auth error:", error);
        cb(false);
      }
    );
  },

  async login(emailOrPin, password) {
    if (!isFirebase) {
      if (emailOrPin === (env.VITE_DEMO_ADMIN_PIN || "1234")) {
        sessionStorage.setItem("dilse_admin", "1");
        return true;
      }
      throw new Error("PIN galat hai");
    }

    const email = emailOrPin.trim().toLowerCase();

    if (email !== ADMIN_EMAIL) {
      throw new Error("Ye email admin account nahi hai.");
    }

    const credential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    if (credential.user.email?.toLowerCase() !== ADMIN_EMAIL) {
      await signOut(auth);
      throw new Error("Unauthorized admin account.");
    }

    return true;
  },

  async logout() {
    if (!isFirebase) {
      sessionStorage.removeItem("dilse_admin");
      return;
    }

    await signOut(auth);
  },
};

