// src/App.jsx
import Navbar from "./components/Navbar";
import Crud from "./components/Crud";

export default function App() {
  return (
    <div style={styles.page}>
      <Navbar />
      <main style={styles.main}>
        <Crud />
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f9fafb",
  },
  main: {
    padding: "0 16px 24px",
  },
};
