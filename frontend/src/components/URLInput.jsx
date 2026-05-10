import { useState } from "react";
import { fetchMediaInfo } from "../services/api";

export default function URLInput({ onFetch }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFetch = async () => {
    if (!url) return setError("Please paste a URL first!");
    setError("");
    setLoading(true);
    try {
      const info = await fetchMediaInfo(url);
      onFetch(info, url);
    } catch {
      setError("Could not fetch media. Check the URL and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <input
        style={styles.input}
        type="text"
        placeholder="Paste any video URL (YouTube, Instagram, Facebook...)"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <button style={styles.button} onClick={handleFetch} disabled={loading}>
        {loading ? "Fetching..." : "Fetch Video"}
      </button>
      {error && <p style={styles.error}>{error}</p>}
    </div>
  );
}

const styles = {
  container: { display: "flex", flexDirection: "column", gap: "10px", width: "100%" },
  input: { padding: "12px", fontSize: "16px", borderRadius: "8px", border: "1px solid #ccc", width: "100%" },
  button: { padding: "12px", fontSize: "16px", backgroundColor: "#6c63ff", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" },
  error: { color: "red", fontSize: "14px" }
};