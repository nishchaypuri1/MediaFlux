import { useState, useEffect, useRef } from "react";
import { fetchMediaInfo, getDownloadURL } from "./services/api";

let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function playBeep(freq = 440, vol = 0.15, duration = 0.4) {
  try {
    const ac = getAudioCtx();
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.connect(g);
    g.connect(ac.destination);
    o.type = "sine";
    o.frequency.setValueAtTime(freq, ac.currentTime);
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    o.start(ac.currentTime);
    o.stop(ac.currentTime + duration);
  } catch (e) {}
}

function playDownloadSound() {
  try {
    const ac = getAudioCtx();
    [
      { freq: 440, start: 0 },
      { freq: 660, start: 0.15 },
      { freq: 880, start: 0.3 },
    ].forEach(({ freq, start }) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.connect(g);
      g.connect(ac.destination);
      o.type = "sine";
      o.frequency.setValueAtTime(freq, ac.currentTime + start);
      g.gain.setValueAtTime(0.15, ac.currentTime + start);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + 0.25);
      o.start(ac.currentTime + start);
      o.stop(ac.currentTime + start + 0.25);
    });
  } catch (e) {}
}

export default function App() {
  const canvasRef = useRef(null);
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState(null);
  const [format, setFormat] = useState("mp4");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("SYSTEM READY // AWAITING INPUT");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animId;
    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      a: Math.random() * 0.8 + 0.2,
    }));

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = "rgba(5,5,16,0.2)";
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(0,255,247,0.04)";
      ctx.lineWidth = 0.5;
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0,255,247,${p.a * 0.7})`;
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.strokeStyle = `rgba(0,255,247,${0.2 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    }
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);

  const handleFetch = async () => {
    if (!url) return;
    setLoading(true);
    setStatus("SCANNING TARGET...");
    playBeep(300, 0.08, 0.2);
    try {
      const data = await fetchMediaInfo(url);
      setInfo(data);
      setStatus("TARGET LOCKED // SELECT FORMAT AND DOWNLOAD");
      playBeep(660, 0.12, 0.3);
    } catch {
      setStatus("ERROR // CHECK BACKEND ON PORT 5000");
      playBeep(150, 0.1, 0.5);
    } finally { setLoading(false); }
  };

  const handleDownload = () => {
    if (!url) return;
    window.open(getDownloadURL(url, format), "_blank");
    playDownloadSound();
    setStatus("DOWNLOAD INITIATED // TRANSFERRING DATA...");
  };

  const s = styles;
  return (
    <div style={s.root}>
      <canvas ref={canvasRef} style={s.canvas} />
      <div style={s.scanline} />
      <div style={s.content}>
        <div style={s.logo}>
          <h1 style={s.title}>MEDIA<span style={{ color: "#00fff7" }}>FLUX</span></h1>
          <p style={s.subtitle}>UNIVERSAL DOWNLOAD SYSTEM V2.0</p>
        </div>

        <div style={s.glowbox}>
          <p style={s.label}>TARGET URL</p>
          <div style={{ display: "flex", gap: "8px" }}>
            <input value={url} onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleFetch()}
              placeholder="https://www.youtube.com/watch?v=..."
              style={s.input} />
            <button onClick={handleFetch} disabled={loading} style={s.btn}>
              {loading ? "..." : "SCAN"}
            </button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "10px" }}>
            {["YOUTUBE", "INSTAGRAM", "FACEBOOK", "TIKTOK", "TWITTER/X", "+1000 MORE"].map(p => (
              <span key={p} style={s.platbadge}>{p}</span>
            ))}
          </div>
        </div>

        {info && (
          <div style={s.glowbox}>
            <p style={s.label}>MEDIA DETECTED</p>
            <div style={s.preview}>
              <img src={info.thumbnail} alt="thumb"
                style={{ width: "90px", height: "58px", objectFit: "cover", border: "1px solid rgba(0,255,247,0.3)", flexShrink: 0 }} />
              <div>
                <p style={{ color: "#fff", fontSize: "13px", marginBottom: "4px" }}>{info.title}</p>
                <p style={{ color: "rgba(0,255,247,0.6)", fontSize: "11px", letterSpacing: "1px" }}>
                  {(info.platform || "UNKNOWN").toUpperCase()} — {Math.floor((info.duration || 0) / 60)}M {(info.duration || 0) % 60}S
                </p>
              </div>
            </div>
            <p style={{ ...s.label, marginTop: "12px" }}>OUTPUT FORMAT</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "8px", marginBottom: "12px" }}>
              {[["MP4", "Video + Audio", "mp4"], ["MP3", "Audio only", "mp3"], ["WEBM", "Web format", "webm"]].map(([f, d, v]) => (
                <div key={v} onClick={() => { setFormat(v); playBeep(520, 0.08, 0.15); }}
                  style={{ ...s.fmt, borderColor: format === v ? "#00fff7" : "rgba(0,255,247,0.2)", background: format === v ? "rgba(0,255,247,0.08)" : "transparent" }}>
                  <span style={{ color: "#00fff7", fontWeight: 700, fontSize: "14px" }}>{f}</span>
                  <span style={{ color: "rgba(0,255,247,0.5)", fontSize: "10px" }}>{d}</span>
                </div>
              ))}
            </div>
            <button onClick={handleDownload} style={s.dlbtn}>[ INITIATE DOWNLOAD ]</button>
          </div>
        )}

        <p style={s.statusbar}>▶ {status}</p>
      </div>
    </div>
  );
}

const mono = "'Courier New', monospace";
const styles = {
  root: { minHeight: "100vh", background: "#050510", position: "relative", overflow: "hidden", fontFamily: mono },
  canvas: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0 },
  scanline: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,247,0.015) 2px,rgba(0,255,247,0.015) 4px)", pointerEvents: "none", zIndex: 1 },
  content: { position: "relative", zIndex: 2, maxWidth: "680px", margin: "0 auto", padding: "2rem 1.5rem" },
  logo: { textAlign: "center", marginBottom: "1.5rem" },
  title: { fontSize: "32px", fontWeight: 700, letterSpacing: "6px", color: "#fff", margin: 0 },
  subtitle: { fontSize: "10px", color: "rgba(0,255,247,0.6)", letterSpacing: "5px", marginTop: "6px" },
  glowbox: { background: "rgba(0,255,247,0.03)", border: "1px solid rgba(0,255,247,0.2)", borderRadius: "2px", padding: "1.25rem", marginBottom: "1rem", position: "relative" },
  label: { fontSize: "10px", color: "#00fff7", letterSpacing: "3px", marginBottom: "10px" },
  input: { flex: 1, background: "rgba(0,255,247,0.05)", border: "1px solid rgba(0,255,247,0.3)", color: "#00fff7", padding: "10px 14px", fontSize: "13px", fontFamily: mono, outline: "none", borderRadius: "2px", width: "100%" },
  btn: { padding: "10px 18px", background: "transparent", border: "1px solid #00fff7", color: "#00fff7", fontSize: "11px", letterSpacing: "2px", cursor: "pointer", fontFamily: mono },
  platbadge: { fontSize: "10px", padding: "3px 10px", border: "1px solid rgba(0,255,247,0.2)", color: "rgba(0,255,247,0.5)", letterSpacing: "1px" },
  preview: { display: "flex", gap: "12px", alignItems: "center", padding: "10px", background: "rgba(0,0,0,0.3)", border: "1px solid rgba(0,255,247,0.1)", marginBottom: "10px" },
  fmt: { border: "1px solid", padding: "10px", textAlign: "center", cursor: "pointer", display: "flex", flexDirection: "column", gap: "4px", transition: "all 0.2s" },
  dlbtn: { width: "100%", padding: "12px", background: "transparent", border: "1px solid #b300ff", color: "#b300ff", fontSize: "12px", letterSpacing: "3px", cursor: "pointer", fontFamily: mono },
  statusbar: { fontSize: "10px", color: "rgba(0,255,247,0.5)", letterSpacing: "2px", marginTop: "8px" },
};