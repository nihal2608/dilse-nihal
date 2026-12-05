import { useEffect, useRef, useState } from "react";
import { createVisit, updateVisit, watchVisit, session, isFirebase, OWNER_NAME, OWNER_IG } from "./store.js";
import { MusicProvider, useMusic, hasSong } from "./Music.jsx";
import { QUESTS, PROPOSAL, NO_TEXTS, WELCOME, g } from "./questions.js";
import Admin from "./Admin.jsx";
import Hearts from "./Hearts.jsx";

// Link ke aage #reset lagao to us browser ka session saaf ho kar main page khulega
if (location.hash === "#reset") {
  session.clear();
  history.replaceState(null, "", location.pathname + location.search);
}

export default function App() {
  const [isAdmin, setIsAdmin] = useState(location.hash === "#admin");
  useEffect(() => {
    const f = () => {
      if (location.hash === "#reset") { session.clear(); history.replaceState(null, "", location.pathname + location.search); location.reload(); return; }
      setIsAdmin(location.hash === "#admin");
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return isAdmin ? <Admin /> : <MusicProvider><Journey /></MusicProvider>;
}

function Journey() {
  const music = useMusic();
  // Page refresh ho jaye to visitor wahi se continue kare (verify lock bypass na ho)
  const [visit, setVisit] = useState(() => session.get()); // {id, name, username, mode, verifyCode, verified, verifiedAs, done}
  const [stage, setStage] = useState(() => {
    const s = session.get();
    if (!s?.id) return "entry";
    if (s.done) return "done";
    return s.verified ? "welcome" : "verify";
  }); // entry | verify | welcome | quest | proposal | done
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState({});
  const [reaction, setReaction] = useState(null);

  const remember = (patch) => setVisit((v) => { const n = { ...v, ...patch }; session.set(n); return n; });
  const save = (patch) => {
    if (visit?.id) updateVisit(visit.id, visit.username, patch).catch(console.error);
  };

  return (
    <div className={`page ${hasSong ? "with-music" : ""}`}>
      <Hearts dense={stage === "done"} />
      <main className="stage" key={stage + qi}>
        {stage === "entry" && (
          <Entry
            onGesture={() => music.start()}
            onEnter={async (v) => {
              const res = await createVisit(v); // fail hua to Entry error dikhayega
              const n = { ...v, ...res, verified: false, verifiedAs: null };
              session.set(n);
              setVisit(n);
              setStage("verify");
            }}
          />
        )}

        {stage === "verify" && visit && (
          <Verify
            visit={visit}
            onClaim={() => { remember({ dmClaimed: true }); save({ step: "waiting for verify", dmClaimed: true }); }}
            onVerified={(d) => {
              remember({ verified: true, verifiedAs: d.verifiedAs || null });
              save({ step: "welcome" });
              setStage("welcome");
            }}
            onReset={() => { session.clear(); location.reload(); }}
          />
        )}

        {stage === "welcome" && visit && (
          <Welcome visit={visit} onNext={() => { save({ step: "quests" }); setStage("quest"); }} />
        )}

        {stage === "quest" && visit && (
          <Quest
            item={QUESTS[visit.mode][qi]}
            index={qi}
            total={QUESTS[visit.mode].length}
            value={answers[QUESTS[visit.mode][qi].id]}
            gender={visit.gender}
            reaction={reaction}
            onAnswer={(val) => {
              if (reaction) return; // reply dikh raha hai, double click ignore
              const item = QUESTS[visit.mode][qi];
              const next = { ...answers, [item.id]: { q: g(item.q, visit.gender), a: val } };
              setAnswers(next);
              const last = qi === QUESTS[visit.mode].length - 1;
              save({ answers: next, step: last ? "proposal" : `quest ${qi + 2}` });
              // pehle chhota sa reply, phir agla sawaal
              setReaction(g(item.react, visit.gender) || "❤️");
              setTimeout(() => {
                setReaction(null);
                if (last) setStage("proposal"); else setQi(qi + 1);
              }, 1700);
            }}
          />
        )}

        {stage === "proposal" && visit && (
          <Proposal
            mode={visit.mode}
            name={visit.name}
            gender={visit.gender}
            onNo={(n) => save({ noAttempts: n })}
            onYes={(n) => { save({ proposal: "YES", noAttempts: n, step: "done" }); remember({ done: true }); setStage("done"); }}
          />
        )}

        {stage === "done" && visit && (
          <section className="card center">
            <div className="big-heart" aria-hidden="true">❤</div>
            <h1 className="script success">{g(PROPOSAL[visit.mode].success, visit.gender)}</h1>
            <p className="muted">— {OWNER_NAME}, sirf {visit.name} ke liye</p>
            <button className="btn ghost done-home" onClick={() => { session.clear(); history.replaceState(null, "", location.pathname + location.search); location.reload(); }}>
              🏠 Main page pe jao
            </button>
          </section>
        )}
      </main>
      {!isFirebase && <div className="demo-tag">Demo mode</div>}
    </div>
  );
}

function Entry({ onEnter, onGesture }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [mode, setMode] = useState("friend");
  const [gender, setGender] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const clean = username.trim().replace(/^@/, "").toLowerCase();
  const valid = name.trim().length > 0 && /^[a-z0-9._]{1,30}$/.test(clean) && Boolean(gender);

  return (
    <section className="card">
      <p className="eyebrow">Ek special jagah, sirf tumhare liye</p>
      <h1 className="script title">Dil Se</h1>
      <p className="muted">Andar aane ke liye apna Instagram username daalo.</p>

      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid || busy) return;
          onGesture?.(); // gaana user ke click pe hi shuru ho sakta hai
          setBusy(true); setErr("");
          try {
            await onEnter({ name: name.trim(), username: clean, mode, gender });
          } catch (x) {
            console.error(x);
            setErr("Entry save nahi hui. Internet check karke dobara try karo.");
            setBusy(false);
          }
        }}
      >
        <label htmlFor="name">Tumhara naam</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jaise: Aapka Name" maxLength={30} />

        <label htmlFor="ig">Instagram username</label>
        <div className="ig-field">
          <span className="ig-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>
          </span>
          <span className="at">@</span>
          <input id="ig" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" autoCapitalize="none" autoComplete="off" />
        </div>

        <span className="label">Tum kaun ho?</span>
        <div className="mode-row" role="radiogroup" aria-label="Tum kaun ho?">
          <button type="button" role="radio" aria-checked={gender === "male"} className={`mode ${gender === "male" ? "on" : ""}`} onClick={() => setGender("male")}>
            👦 Ladka
          </button>
          <button type="button" role="radio" aria-checked={gender === "female"} className={`mode ${gender === "female" ? "on" : ""}`} onClick={() => setGender("female")}>
            👧 Ladki
          </button>
        </div>

        <span className="label">Hum kya hain?</span>
        <div className="mode-row" role="radiogroup">
          <button type="button" role="radio" aria-checked={mode === "friend"} className={`mode ${mode === "friend" ? "on" : ""}`} onClick={() => setMode("friend")}>
            🤝 Dost
          </button>
          <button type="button" role="radio" aria-checked={mode === "couple"} className={`mode ${mode === "couple" ? "on" : ""}`} onClick={() => setMode("couple")}>
            ❤️ Kuch zyada special
          </button>
        </div>

        {err && <p className="error-text">{err}</p>}
        <button className="btn primary" disabled={!valid || busy}>
          {busy ? "Andar ja rahe hain..." : "Enter karo ✨"}
        </button>
        <p className="fine">Password kabhi mat daalna. Tumhara naam, username aur jawab website banane wale ko dikhenge.</p>
      </form>
    </section>
  );
}

function Verify({ visit, onClaim, onVerified, onReset }) {
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);
  const [justVerified, setJustVerified] = useState(false);
  const claimed = Boolean(visit.dmClaimed);
  const codeRef = useRef(null);
  const doneRef = useRef(false);
  const msg = `Hi! Mera code: ${visit.verifyCode}`;

  // Admin ke verify karte hi live pata chal jaata hai, phir 2 sec "Verified" dikha ke aage
  useEffect(() => watchVisit(visit.id, (d) => {
    if (d.verified && !doneRef.current) {
      doneRef.current = true;
      setJustVerified(true);
      setTimeout(() => onVerified(d), 2000);
    }
  }), [visit.id]);

  if (justVerified) {
    return (
      <section className="card center">
        <div className="big-heart" aria-hidden="true">✓</div>
        <h1 className="script title small">Verified!</h1>
        <p className="lead">Pehchaan liya tumhe 😊 Chalo andar chalte hain...</p>
      </section>
    );
  }

  if (claimed) {
    return (
      <section className="card center">
        <p className="eyebrow">Step 2 · Thoda intezaar</p>
        <div className="wait-heart" aria-hidden="true">❤</div>
        <h1 className="script title small">Tumhara DM check ho raha hai...</h1>
        <p className="muted">
          Jaise hi code <b>{visit.verifyCode}</b> match hoga, ye page apne aap aage badh jayega.
          Page band mat karo. Band ho gaya to wapas link kholna, yahin se shuru hoga.
        </p>
        <p className="status-line" role="status"><span className="dot" /> Verify hone ka intezaar...</p>
        <a className="btn ghost block" href={`https://ig.me/m/${encodeURIComponent(OWNER_IG)}`} target="_blank" rel="noreferrer">
          DM dobara bhejo 📩
        </a>
        <button className="link-btn" onClick={onReset}>Galat username daala? Dobara shuru karo</button>
      </section>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(msg);
    } catch {
      // purane browsers: text select kar do taaki user khud copy kare
      const r = document.createRange();
      r.selectNodeContents(codeRef.current);
      const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    setCopied(true);
  };

  return (
    <section className="card center">
      <p className="eyebrow">Step 1 · Verify karo</p>
      <h1 className="script title small">Ye tum hi ho na, @{visit.username}?</h1>
      <p className="muted">
        Ye code apne <b>@{visit.username}</b> Instagram account se mujhe DM karo.
        Isse pata chalega ki account sach me tumhara hai.
      </p>

      <div className="code-box">
        <span className="code" ref={codeRef}>{visit.verifyCode}</span>
        <button type="button" className="btn ghost sm" onClick={copy}>
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>

      <ol className="steps">
        <li>Code copy karo</li>
        <li>
          Instagram pe <b>@{OWNER_IG}</b> ko DM karo
        </li>
        <li>Wapas aake neeche wala button dabao</li>
      </ol>

      <a
        className="btn primary block"
        href={`https://ig.me/m/${encodeURIComponent(OWNER_IG)}`}
        target="_blank"
        rel="noreferrer"
        onClick={() => { copy(); setOpened(true); }}
      >
        Instagram DM kholo 📩
      </a>
      <button className="btn ghost block" onClick={onClaim} disabled={!opened && !copied}>
        Maine code bhej diya →
      </button>
      <p className="fine">Verify hone ke baad hi quests khulenge 🔒</p>
    </section>
  );
}

function Welcome({ visit, onNext }) {
  return (
    <section className="card center">
      <p className="eyebrow">@{visit.verifiedAs || visit.username} · Verified ✓</p>
      <h1 className="script title">Welcome, {visit.name}!</h1>
      <p className="lead">
        {g(WELCOME[visit.mode], visit.gender)}
      </p>
      <button className="btn primary" onClick={onNext}>Quests shuru karo →</button>
    </section>
  );
}

function Quest({ item, index, total, value, onAnswer, gender, reaction }) {
  const [text, setText] = useState(value?.a ?? "");
  return (
    <section className="card">
      <div className="progress" aria-label={`Quest ${index + 1} of ${total}`}>
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} className={i <= index ? "done" : ""} />
        ))}
      </div>
      <h2 className="q">{g(item.q, gender)}</h2>

      {reaction && (
        <div className="reaction" role="status">
          <span className="reaction-avatar" aria-hidden="true">💬</span>
          <p>{reaction}</p>
        </div>
      )}

      {!reaction && item.type === "choice" && (
        <div className="options">
          {item.options.map((o) => (
            <button key={o} className="option" onClick={() => onAnswer(g(o, gender))}>{g(o, gender)}</button>
          ))}
        </div>
      )}

      {!reaction && item.type === "text" && (
        <form className="form" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onAnswer(text.trim()); }}>
          <textarea id={`q-${item.id}`} rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={item.placeholder} maxLength={500} />
          <button className="btn primary" disabled={!text.trim()}>Aage →</button>
        </form>
      )}

      {!reaction && item.type === "scale" && (
        <div className="scale">
          {Array.from({ length: 10 }).map((_, i) => (
            <button key={i} className="option num" onClick={() => onAnswer(String(i + 1))}>{i + 1}</button>
          ))}
        </div>
      )}
    </section>
  );
}

function Proposal({ mode, name, gender, onYes, onNo }) {
  const p = PROPOSAL[mode];
  const [noCount, setNoCount] = useState(0);
  const [pos, setPos] = useState(null);
  const boxRef = useRef(null);

  const dodge = () => {
    const n = noCount + 1;
    setNoCount(n);
    onNo(n);
    const box = boxRef.current?.getBoundingClientRect();
    if (!box) return;
    setPos({
      left: Math.random() * Math.max(0, box.width - 110),
      top: Math.random() * Math.max(0, box.height - 48),
    });
  };

  return (
    <section className="card center">
      <p className="eyebrow">{p.title}</p>
      <h1 className="script ask">{name}, {g(p.ask, gender)}</h1>
      <div className="answer-zone" ref={boxRef}>
        <button
          className="btn primary yes"
          style={{ transform: `scale(${1 + Math.min(noCount, 6) * 0.12})` }}
          onClick={() => onYes(noCount)}
        >
          {p.yes}
        </button>
        <button
          className="btn ghost no"
          style={pos ? { position: "absolute", left: pos.left, top: pos.top } : undefined}
          onMouseEnter={dodge}
          onClick={dodge}
        >
          {noCount ? g(NO_TEXTS[(noCount - 1) % NO_TEXTS.length], gender) : p.no}
        </button>
      </div>
    </section>
  );
}
