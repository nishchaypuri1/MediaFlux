import FormatSelector from "./FormatSelector";
import { getDownloadURL } from "../services/api";
import { useState } from "react";

export default function DownloadCard({ info, url }) {
  const [format, setFormat] = useState("mp4");

  const handleDownload = () => {
    const downloadUrl = getDownloadURL(url, format);
    window.open(downloadUrl, "_blank");
  };

  return (
    <div style={styles.card}>
      <img src={info.thumbnail} alt="thumbnail" style={styles.thumbnail} />
      <div style={styles.details}>
        <h2 style={styles.title}>{info.title}</h2>
        <p style={styles.platform}>Platform: <strong>{info.platform}</strong></p>
        <p style={styles.duration}>Duration: <strong>{info.duration}s</strong></p>
        <FormatSelector format={format} onChange={setFormat} />
        <button style={styles.button} onClick={handleDownload}>
          ⬇ Download as {format.toUpperCase()}
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: { display: "flex", gap: "20px", background: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", marginTop: "20px" },
  thumbnail: { width: "200px", height: "130px", objectFit: "cover", borderRadius: "8px" },
  details: { display: "flex", flexDirection: "column", gap: "8px", flex: 1 },
  title: { fontSize: "18px", fontWeight: "bold", margin: 0 },
  platform: { margin: 0, color: "#555" },
  duration: { margin: 0, color: "#555" },
  button: { padding: "12px", backgroundColor: "#28a745", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "16px", marginTop: "10px" }
};