import { useEffect, useState } from "react";
import { adminAuth, listVisits, removeVisit, setVerified, isFirebase, OWNER_IG } from "./store.js";

const fmt = (iso) => (iso ? new Date(iso).toLocaleString("en-IN", {
  day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
}) : "—");

export default function Admin() {
  const [authed, setAuthed] = useState(null);
  useEffect(() => adminAuth.watch(setAuthed), []);
  if (authed === null) return <div className="admin"><p className="muted">Loading...</p></div>;
  return authed ? <Dashboard /> : <Login onOk={() => setAuthed(true)} />;
}

function Login({ onOk }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [err, setErr] = useState("");
  return (
    <div className="admin">
      <form className="card form narrow" onSubmit={async (e) => {
        e.preventDefault(); setErr("");
        try { await adminAuth.login(a, b); onOk(); }
        catch (x) { setErr(isFirebase ? "Email ya password galat hai" : x.message); }
      }}>
        <h1 className="script title small">Admin Panel</h1>
        {isFirebase ? (
          <>
            <label htmlFor="em">Email</label>
            <input id="em" type="email" value={a} onChange={(e) => setA(e.target.value)} />
            <label htmlFor="pw">Password</label>
            <input id="pw" type="password" value={b} onChange={(e) => setB(e.target.value)} />
          </>
        ) : (
          <>
            <label htmlFor="pin">Demo PIN</label>
            <input id="pin" type="password" value={a} onChange={(e) => setA(e.target.value)} placeholder="1234" />
          </>
        )}
        {err && <p className="error">{err}</p>}
        <button className="btn primary">Login</button>
        <a className="fine" href="#">← Website pe wapas</a>
      </form>
    </div>
  );
}

function VerifyPanel({ r, onChange }) {
  const [other, setOther] = useState(false);
  const [acc, setAcc] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (verified, as = null) => {
    setBusy(true);
    try { await setVerified(r.id, verified, as); await onChange(); }
    finally { setBusy(false); }
  };
  const igLink = (u) => `https://instagram.com/${encodeURIComponent(u)}`;

  if (r.verified) {
    return (
      <div className="verify-panel ok">
        <p>
          ✓ Verified: code <b>{r.verifyCode}</b> is account se aaya:{" "}
          <a href={igLink(r.verifiedAs || r.username)} target="_blank" rel="noreferrer">@{r.verifiedAs || r.username}</a>
        </p>
        {r.verifiedAs && r.verifiedAs !== r.username && (
          <p className="warn">⚠️ Visitor ne username @{r.username} likha tha, par asli account @{r.verifiedAs} hai.</p>
        )}
        <button className="btn ghost sm" disabled={busy} onClick={() => run(false)}>Unverify</button>
      </div>
    );
  }

  return (
    <div className="verify-panel">
      <p>
        DMs me ye code dhoondo: <b className="code sm">{r.verifyCode}</b>
        {r.dmClaimed ? " · visitor ne kaha ki DM bhej diya" : " · visitor ne abhi DM confirm nahi kiya"}
      </p>
      <div className="row">
        <button className="btn primary sm" disabled={busy} onClick={() => run(true, r.username)}>
          ✓ @{r.username} se aaya, Verify karo
        </button>
        <button className="btn ghost sm" disabled={busy} onClick={() => setOther(!other)}>
          Kisi aur account se aaya?
        </button>
      </div>
      {other && (
        <form className="row other" onSubmit={(e) => {
          e.preventDefault();
          const u = acc.trim().replace(/^@/, "").toLowerCase();
          if (u) run(true, u);
        }}>
          <input id={`acc-${r.id}`} value={acc} onChange={(e) => setAcc(e.target.value)} placeholder="asli @username jisse DM aaya" />
          <button className="btn primary sm" disabled={busy || !acc.trim()}>Is account se verify</button>
        </form>
      )}
    </div>
  );
}

function Dashboard() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState(null);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true); setErr("");
    try { setRows(await listVisits()); }
    catch (e) { setErr("Data load nahi hua: " + e.message); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const shown = rows.filter((r) =>
    filter === "all" ? true : filter === "pending" ? !r.verified
      : filter === "male" || filter === "female" ? r.gender === filter : r.mode === filter);
  const yes = rows.filter((r) => r.proposal === "YES").length;
  const verifiedCount = rows.filter((r) => r.verified).length;
  const realName = (r) => r.verifiedAs || r.username;

  return (
    <div className="admin">
      <header className="admin-head">
        <div>
          <h1 className="script title small">Kaun aaya? 👀</h1>
          <p className="muted">{isFirebase ? "Live data (Firebase)" : "Demo mode: sirf is browser ka data"}</p>
        </div>
        <div className="row">
          <button className="btn ghost sm" onClick={load}>Refresh</button>
          <button className="btn ghost sm" onClick={() => adminAuth.logout().then(() => location.reload())}>Logout</button>
        </div>
      </header>

      <div className="stats">
        <div><b>{rows.length}</b><span>Total visits</span></div>
        <div><b>{verifiedCount}</b><span>Verified ✓</span></div>
        <div><b>{yes}</b><span>Ne "Haan" bola</span></div>
      </div>

      <p className="hint">
        Verify kaise karein: Instagram pe <b>@{OWNER_IG}</b> ke DMs kholo. Jo code aaya hai, wo neeche entry me dhoondo
        aur dekho DM kis account se aaya. Same account ho to "Verify" dabao.
      </p>

      <div className="row filters">
        {[["all", "Sab"], ["pending", "⏳ Verify baaki"], ["male", "👦 Ladke"], ["female", "👧 Ladkiyan"], ["friend", "🤝 Dost"], ["couple", "❤️ Couple"]].map(([k, l]) => (
          <button key={k} className={`chip ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>{l}</button>
        ))}
      </div>

      {err && <p className="error">{err}</p>}
      {loading ? <p className="muted">Loading...</p> : shown.length === 0 ? (
        <div className="card empty">
          <p>Abhi koi nahi aaya. Website ka link Instagram pe share karo, jo bhi enter karega yahan dikhega.</p>
        </div>
      ) : (
        <ul className="visits">
          {shown.map((r) => (
            <li key={r.id} className="visit">
              <button className="visit-top" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>
                <div className="who">
                  <strong>{r.name}</strong>
                  <span className="handle">
                    @{realName(r)}
                    {r.verifiedAs && r.verifiedAs !== r.username && (
                      <span className="warn"> (likha tha @{r.username})</span>
                    )}
                  </span>
                </div>
                <div className="meta">
                  <span className={`pill ${r.verified ? "yes" : "wait"}`}>
                    {r.verified ? "✓ Verified" : r.verifyCode ? `⏳ ${r.verifyCode}` : "Purani entry"}
                  </span>
                  {r.gender && (
                    <span className={`pill ${r.gender}`}>{r.gender === "female" ? "👧 Ladki" : "👦 Ladka"}</span>
                  )}
                  <span className={`pill ${r.mode}`}>{r.mode === "couple" ? "❤️ Couple" : "🤝 Dost"}</span>
                  <span className={`pill ${r.proposal === "YES" ? "yes" : "wait"}`}>
                    {r.proposal === "YES" ? "Haan bola ✓" : r.step}
                  </span>
                  <span className="time">{fmt(r.createdAt)}</span>
                </div>
              </button>
              {open === r.id && (
                <div className="visit-body">
                  {r.verifyCode && (
                    <VerifyPanel r={r} onChange={load} />
                  )}
                  <p className="muted">Device: {r.device} · Last activity: {fmt(r.updatedAt)} · "Nahi" try kiya: {r.noAttempts || 0} baar</p>
                  {Object.keys(r.answers || {}).length === 0 ? <p className="muted">Abhi koi jawab nahi diya.</p> : (
                    <dl>
                      {Object.entries(r.answers).map(([k, v]) => (
                        <div key={k}><dt>{v.q}</dt><dd>{v.a}</dd></div>
                      ))}
                    </dl>
                  )}
                  <button className="btn ghost sm danger" onClick={async () => { await removeVisit(r.id); load(); }}>Delete entry</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
