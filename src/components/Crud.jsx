import { useEffect, useMemo, useState } from "react";
import api from "../api/axiosConfig";

export default function Crud() {
  // Form state
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  // Data state
  const [products, setProducts] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const isEditing = useMemo(() => editingId !== null, [editingId]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 2000);
  };

  // READ (initial load)
  const fetchProducts = async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      // Reqres provides "users" — we map them into "products" for CRUD demo
      const res = await api.get("/users", { params: { page: 1 } });

      const mapped = (res.data?.data || []).map((u) => ({
        id: u.id,
        name: `${u.first_name} ${u.last_name}`, // treat as product name
        price: (u.id * 10).toFixed(2), // fake price
      }));

      setProducts(mapped);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load products.";
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const resetForm = () => {
    setName("");
    setPrice("");
    setEditingId(null);
  };

  // CREATE or UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const trimmedName = name.trim();
    const trimmedPrice = price.toString().trim();

    if (!trimmedName || !trimmedPrice) {
      setErrorMsg("Please fill in both name and price.");
      return;
    }

    const parsedPrice = Number(trimmedPrice);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setErrorMsg("Price must be a valid non-negative number.");
      return;
    }

    setSaving(true);

    try {
      if (!isEditing) {
        // CREATE (POST)
        await api.post("/users", {
          name: trimmedName,
          price: parsedPrice,
        });

        const newProduct = {
          id: Date.now(), // local id since API is demo
          name: trimmedName,
          price: parsedPrice.toFixed(2),
        };

        setProducts((prev) => [newProduct, ...prev]);
        resetForm();
        showSuccess("Product created!");
      } else {
        // UPDATE (PUT)
        await api.put(`/users/${editingId}`, {
          name: trimmedName,
          price: parsedPrice,
        });

        setProducts((prev) =>
          prev.map((p) =>
            p.id === editingId
              ? { ...p, name: trimmedName, price: parsedPrice.toFixed(2) }
              : p
          )
        );

        resetForm();
        showSuccess("Product updated!");
      }
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to save product.";
      setErrorMsg(message);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (product) => {
    setErrorMsg("");
    setSuccessMsg("");
    setEditingId(product.id);
    setName(product.name);
    setPrice(product.price);
  };

  // DELETE
  const handleDelete = async (id) => {
    setErrorMsg("");
    setSuccessMsg("");

    const ok = window.confirm("Delete this product?");
    if (!ok) return;

    try {
      await api.delete(`/users/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));

      if (editingId === id) resetForm();
      showSuccess("Product deleted!");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to delete product.";
      setErrorMsg(message);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.headerRow}>
        <h2 style={styles.title}>Product CRUD</h2>
        <button onClick={fetchProducts} style={styles.secondaryBtn} disabled={loading}>
          Refresh
        </button>
      </div>

      {/* Messages */}
      {errorMsg && <div style={styles.error}>{errorMsg}</div>}
      {successMsg && <div style={styles.success}>{successMsg}</div>}

      {/* Form */}
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Product name"
          style={styles.input}
        />
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price (e.g., 49.90)"
          style={styles.input}
          inputMode="decimal"
        />

        <button type="submit" style={styles.primaryBtn} disabled={saving}>
          {saving ? "Saving..." : isEditing ? "Update" : "Create"}
        </button>

        {isEditing && (
          <button type="button" onClick={resetForm} style={styles.secondaryBtn} disabled={saving}>
            Cancel
          </button>
        )}
      </form>

      {/* List */}
      {loading ? (
        <div style={styles.card}>
          <p style={styles.muted}>Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div style={styles.card}>
          <p style={styles.muted}>No products found.</p>
        </div>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Price</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={styles.td}>{p.name}</td>
                  <td style={styles.td}>RM {p.price}</td>
                  <td style={styles.td}>
                    <button onClick={() => startEdit(p)} style={styles.smallBtn}>
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      style={{ ...styles.smallBtn, ...styles.dangerBtn }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 1000, margin: "24px auto", padding: 16 },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  title: { margin: 0 },

  form: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 12,
  },
  input: {
    flex: "1 1 220px",
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    outline: "none",
  },
  primaryBtn: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #111827",
    background: "#111827",
    color: "white",
    cursor: "pointer",
  },
  secondaryBtn: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    background: "white",
    cursor: "pointer",
  },

  error: {
    border: "1px solid #fca5a5",
    background: "#fef2f2",
    color: "#b00020",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  success: {
    border: "1px solid #86efac",
    background: "#f0fdf4",
    color: "#166534",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },

  card: {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: 16,
    background: "white",
  },
  muted: { margin: 0, color: "#6b7280" },

  tableWrap: {
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    overflow: "hidden",
    background: "white",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "left",
    padding: 12,
    background: "#f9fafb",
    borderBottom: "1px solid #e5e7eb",
    fontSize: 14,
  },
  td: { padding: 12, borderBottom: "1px solid #f3f4f6", fontSize: 14 },

  smallBtn: {
    padding: "6px 10px",
    borderRadius: 10,
    border: "1px solid #e5e7eb",
    background: "white",
    cursor: "pointer",
    marginRight: 8,
  },
  dangerBtn: {
    border: "1px solid #fecaca",
    color: "#b00020",
  },
};
