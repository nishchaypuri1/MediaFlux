export default function FormatSelector({ format, onChange }) {
  return (
    <div style={styles.container}>
      <label style={styles.label}>Select Format:</label>
      <select style={styles.select} value={format} onChange={(e) => onChange(e.target.value)}>
        <option value="mp4">MP4 (Video)</option>
        <option value="mp3">MP3 (Audio Only)</option>
        <option value="webm">WEBM (Video)</option>
      </select>
    </div>
  );
}

const styles = {
  container: { display: "flex", alignItems: "center", gap: "10px" },
  label: { fontSize: "14px", fontWeight: "bold" },
  select: { padding: "8px 12px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px" }
};