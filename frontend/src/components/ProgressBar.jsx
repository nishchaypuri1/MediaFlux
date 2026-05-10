export default function ProgressBar({ progress }) {
  return (
    <div style={styles.wrapper}>
      <div style={{ ...styles.bar, width: `${progress}%` }} />
      <span style={styles.label}>{progress}%</span>
    </div>
  );
}

const styles = {
  wrapper: { width: "100%", background: "#e0e0e0", borderRadius: "8px", height: "20px", position: "relative", overflow: "hidden", marginTop: "10px" },
  bar: { height: "100%", background: "#6c63ff", transition: "width 0.3s ease" },
  label: { position: "absolute", right: "8px", top: "1px", fontSize: "12px", fontWeight: "bold" }
};