export default function Navbar() {
  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <div style={styles.brand}>Mini Project 2</div>
        <div style={styles.links}>
          <span style={styles.link}>Product CRUD App</span>
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    position: "sticky",
    top: 0,
    zIndex: 10,
    borderBottom: "1px solid #e5e7eb",
    background: "white",
  },
  inner: {
    maxWidth: 1000,
    margin: "0 auto",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { fontWeight: 800 },
  link: { color: "#6b7280", fontSize: 14 },
};
