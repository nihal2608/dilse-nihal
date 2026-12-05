// Background romantic song: YouTube link YA apni mp3 file (public/ folder me)
import { createContext, useContext, useEffect, useRef, useState } from "react";

const env = import.meta.env;

function ytId(s) {
  if (!s) return "";
  const m = s.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/);
  if (m) return m[1];
  return /^[\w-]{11}$/.test(s.trim()) ? s.trim() : "";
}

export const SONG = {
  file: env.VITE_SONG_FILE || "",                 // jaise: /song.mp3
  youtube: ytId(env.VITE_SONG_YOUTUBE || ""),     // poora YouTube link paste karo
  title: env.VITE_SONG_TITLE || "Arz Kiya Hai",
  artist: env.VITE_SONG_ARTIST || "Anuv Jain · Coke Studio Bharat",
  start: Number(env.VITE_SONG_START || 0),        // gaana kitne second se shuru ho
};
export const hasSong = Boolean(SONG.file || SONG.youtube);

const Ctx = createContext({ start() {}, toggle() {}, playing: false });
export const useMusic = () => useContext(Ctx);

let ytApi; // YouTube IFrame API ek hi baar load ho
function loadYT() {
  if (ytApi) return ytApi;
  ytApi = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  });
  return ytApi;
}

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const ytRef = useRef(null);
  const ytBox = useRef(null);
  const wantPlay = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (SONG.file || !SONG.youtube) return;
    let dead = false;
    loadYT().then((YT) => {
      if (dead || !ytBox.current) return;
      ytRef.current = new YT.Player(ytBox.current, {
        videoId: SONG.youtube,
        playerVars: {
          start: SONG.start, playsinline: 1, controls: 0, rel: 0,
          modestbranding: 1, loop: 1, playlist: SONG.youtube,
        },
        events: {
          onReady: (e) => { if (wantPlay.current) e.target.playVideo(); },
          onStateChange: (e) => setPlaying(e.data === 1),
        },
      });
    });
    return () => { dead = true; };
  }, []);

  const play = () => {
    wantPlay.current = true;
    if (SONG.file && audioRef.current) {
      if (SONG.start && audioRef.current.currentTime < SONG.start) audioRef.current.currentTime = SONG.start;
      audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      ytRef.current?.playVideo?.();
    }
  };
  const pause = () => {
    wantPlay.current = false;
    if (SONG.file) { audioRef.current?.pause(); setPlaying(false); }
    else ytRef.current?.pauseVideo?.();
  };

  const api = { start: play, toggle: () => (playing ? pause() : play()), playing };

  return (
    <Ctx.Provider value={api}>
      {children}
      {hasSong && (
        <div className={`music ${playing ? "on" : ""}`}>
          {SONG.file ? (
            <>
              <audio ref={audioRef} src={SONG.file} loop preload="auto"
                onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
              <span className="disc" aria-hidden="true">♪</span>
            </>
          ) : (
            <div className="yt-frame"><div ref={ytBox} /></div>
          )}
          <div className="music-text">
            <strong>{SONG.title}</strong>
            <span>{SONG.artist}</span>
          </div>
          <button className="music-btn" onClick={api.toggle} aria-label={playing ? "Gaana roko" : "Gaana chalao"}>
            {playing ? (
              <svg viewBox="0 0 24 24" width="18" height="18"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
            )}
          </button>
          {playing && <span className="bars" aria-hidden="true"><i /><i /><i /></span>}
        </div>
      )}
    </Ctx.Provider>
  );
}
