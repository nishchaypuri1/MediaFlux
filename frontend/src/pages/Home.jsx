import { useState } from "react";
import { fetchMediaInfo, getDownloadURL } from "../services/api";

export default function App() {
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState(null);
  const [format, setFormat] = useState("mp4");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFetch = async () => {
    if (!url) return;
    setLoading(true); setError("");
    try {
      const data = await fetchMediaInfo(url);
      setInfo(data);
    } catch { setError("Could not fetch. Is the backend running?"); }
    finally { setLoading(false); }
  };

  const handleDownload = () => window.open(getDownloadURL(url, format), "_blank");

  const platforms = [
    { label: "YouTube", check: (u) => u.includes("youtube") || u.includes("youtu.be") },
    { label: "Instagram", check: (u) => u.includes("instagram") },
    { label: "Facebook", check: (u) => u.includes("facebook") || u.includes("fb.watch") },
    { label: "Twitter/X", check: (u) => u.includes("twitter") || u.includes("x.com") },
  ];
  const detected = platforms.find(p => p.check(url))?.label || "Unknown";

  return (
    <div style={{ minHeight: "100vh", background: "#f5f4fe", display: "flex", justifyContent: "center", padding: "2rem 1rem" }}>
      <div style={{ width: "100%", maxWidth: "680px" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "28px", fontWeight: 500, color: "#1a1a2e" }}>🎬 Media Downloader</h1>
          <p style={{ color: "#666", marginTop: "6px" }}>Download videos from any platform instantly</p>
          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}>
            {["YouTube", "Instagram", "Facebook", "Twitter/X", "TikTok", "1000+ more"].map(p => (
              <span key={p} style={{ fontSize: "12px", padding: "4px 12px", borderRadius: "20px", border: "1px solid #ddd", background: "#fff", color: "#555" }}>{p}</span>
            ))}
          </div>
        </div>

        <div style={card}>
          <p style={label}>Paste your link</p>
          <div style={{ display: "flex", gap: "10px" }}>
            <input value={url} onChange={e => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              style={{ flex: 1, padding: "10px 14px", fontSize: "15px", borderRadius: "8px", border: "1px solid #ddd", outline: "none" }} />
            <button onClick={handleFetch} disabled={loading}
              style={{ padding: "10px 20px", background: "#534AB7", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 500 }}>
              {loading ? "Fetching..." : "Fetch"}
            </button>
          </div>
          {error && <p style={{ color: "red", fontSize: "13px", marginTop: "8px" }}>{error}</p>}
        </div>

        {info && (
          <div style={card}>
            <p style={label}>Video info</p>
            <div style={{ display: "flex", gap: "14px", background: "#f9f8ff", borderRadius: "8px", padding: "12px", marginBottom: "16px" }}>
              <img src={info.thumbnail} alt="thumb" style={{ width: "100px", height: "64px", objectFit: "cover", borderRadius: "6px" }} />
              <div>
                <p style={{ fontWeight: 500, fontSize: "14px", color: "#1a1a2e" }}>{info.title}</p>
                <p style={{ fontSize: "12px", color: "#888", marginTop: "4px" }}>Platform: {info.platform} • {Math.floor(info.duration / 60)}m {info.duration % 60}s</p>
              </div>
            </div>

            <p style={label}>Select format</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "8px", marginBottom: "16px" }}>
              {[["mp4","Video + Audio"],["mp3","Audio only"],["webm","Web format"]].map(([f, desc]) => (
                <div key={f} onClick={() => setFormat(f)}
                  style={{ border: `1.5px solid ${format === f ? "#534AB7" : "#ddd"}`, background: format === f ? "#EEEDFE" : "#fafafa", borderRadius: "8px", padding: "10px", textAlign: "center", cursor: "pointer" }}>
                  <p style={{ fontWeight: 500, color: "#534AB7" }}>{f.toUpperCase()}</p>
                  <p style={{ fontSize: "11px", color: "#888" }}>{desc}</p>
                </div>
              ))}
            </div>

            <button onClick={handleDownload}
              style={{ width: "100%", padding: "12px", background: "#534AB7", color: "#fff", border: "none", borderRadius: "8px", fontSize: "15px", fontWeight: 500, cursor: "pointer" }}>
              ⬇ Download as {format.toUpperCase()}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const card = { background: "#fff", border: "1px solid #eee", borderRadius: "12px", padding: "1.5rem", marginBottom: "1rem" };
const label = { fontSize: "12px", color: "#888", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "10px" };