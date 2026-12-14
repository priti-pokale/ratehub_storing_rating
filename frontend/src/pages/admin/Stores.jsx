
import { useEffect, useState } from "react";
import {
  Store, Plus, Search, RefreshCw, Eye, X,
  MapPin, Star, ChevronLeft, ChevronRight
} from "lucide-react";
import api from "../../services/api";
import "./admin.css";

const initialForm = {
  name: "",
  email: "",
  address: "",
  ownerId: "",
};

function Stores() {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStores, setTotalStores] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [selectedStore, setSelectedStore] = useState(null);

  const limit = 10;

  const fetchStores = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/stores", {
        params: {
          search: search.trim() || undefined,
          page,
          limit,
          sortBy,
          sortOrder,
        },
      });

      const root = response.data?.data ?? response.data;
      const list = Array.isArray(root)
        ? root
        : root.stores ?? root.results ?? [];

      setStores(list);
      const total = Number(root.total ?? root.totalStores ?? list.length);
      setTotalStores(total);
      setTotalPages(Number(
        root.totalPages ?? Math.max(1, Math.ceil(total / limit))
      ));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load stores.");
    } finally {
      setLoading(false);
    }
  };

  const fetchOwners = async () => {
    try {
      const response = await api.get("/admin/users", {
        params: { role: "OWNER", limit: 100, page: 1 },
      });

      const root = response.data?.data ?? response.data;
      const list = Array.isArray(root)
        ? root
        : root.users ?? root.results ?? [];

      setOwners(list.filter((user) => user.role === "OWNER"));
    } catch {
      setOwners([]);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [page, sortBy, sortOrder, search]);

  useEffect(() => {
    fetchOwners();
  }, []);

  const createStore = async (e) => {
    e.preventDefault();
    setMessage("");

    if (form.name.trim().length < 20 || form.name.trim().length > 60) {
      setMessage("Store name must contain 20–60 characters.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        };

        if (form.ownerId) {
        payload.ownerId = Number(form.ownerId);
        }

        await api.post("/admin/stores", payload);

      setMessage("Store created successfully.");
      setForm(initialForm);
      setShowForm(false);
      setPage(1);
      await fetchStores();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to create store."
      );
    } finally {
      setSaving(false);
    }
  };

  const changeSort = (value) => {
    if (sortBy === value) {
      setSortOrder((current) => current === "asc" ? "desc" : "asc");
    } else {
      setSortBy(value);
      setSortOrder("asc");
    }
    setPage(1);
  };

  return (
    <div className="admin-page">
      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">MANAGEMENT</span>
          <h1>Store Management</h1>
          <p>Create, assign and manage stores on RateHub.</p>
        </div>

        <button
          className="admin-primary-btn"
          onClick={() => {
            setMessage("");
            setShowForm(true);
          }}
        >
          <Plus size={17} /> Add Store
        </button>
      </div>

      <div className="users-summary">
        <div className="users-summary-icon store-summary-icon">
          <Store size={23} />
        </div>
        <div>
          <span>Total registered stores</span>
          <h2>{totalStores}</h2>
        </div>
        <button className="admin-refresh" onClick={fetchStores} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {message && !showForm && (
        <div className="admin-success-message">{message}</div>
      )}
      {error && <div className="admin-error">{error}</div>}

      <div className="users-toolbar">
        <div className="users-search">
          <Search size={18} />
          <input
            placeholder="Search stores by name or address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          value={`${sortBy}:${sortOrder}`}
          onChange={(e) => {
            const [field, order] = e.target.value.split(":");
            setSortBy(field);
            setSortOrder(order);
            setPage(1);
          }}
        >
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="name:asc">Name A–Z</option>
          <option value="name:desc">Name Z–A</option>
          <option value="email:asc">Email A–Z</option>
          <option value="email:desc">Email Z–A</option>
        </select>
      </div>

      <div className="users-table-card">
        <div className="users-table-heading">
          <div>
            <h2>All Stores</h2>
            <p>Store information, ownership and ratings</p>
          </div>
          <span>{totalStores} stores</span>
        </div>

        {loading ? (
          <div className="users-empty">Loading stores...</div>
        ) : stores.length === 0 ? (
          <div className="users-empty">
            <Store size={34} />
            <h3>No stores found</h3>
            <p>Try another search or create a new store.</p>
          </div>
        ) : (
          <div className="users-table-scroll">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Store</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Owner</th>
                  <th>Rating</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((store) => (
                  <tr key={store.id}>
                    <td>
                      <div className="user-table-name">
                        <div className="user-avatar store-avatar">
                          <Store size={16} />
                        </div>
                        <strong>{store.name}</strong>
                      </div>
                    </td>
                    <td>{store.email}</td>
                    <td className="user-address-cell">{store.address}</td>
                    <td>{store.owner?.name || store.ownerName || "Unassigned"}</td>
                    <td>
                      <span className="store-rating-badge">
                        <Star size={13} fill="currentColor"/>
                        {Number(
                          store.averageRating ?? store.avgRating ?? 0
                        ).toFixed(1)}
                      </span>
                    </td>
                    <td>
                      <button
                        className="user-view-btn"
                        onClick={() => setSelectedStore(store)}
                        title="View store"
                      >
                        <Eye size={17}/>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="users-pagination">
          <span>Page {page} of {totalPages}</span>
          <div>
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={17}/> Previous
            </button>
            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight size={17}/>
            </button>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">NEW LISTING</span>
                <h2>Create Store</h2>
                <p>Add a store and optionally assign an owner.</p>
              </div>
              <button className="modal-close" onClick={() => setShowForm(false)}>
                <X size={21}/>
              </button>
            </div>

            {message && <div className="admin-error">{message}</div>}

            <form onSubmit={createStore}>
              <label>Store name</label>
              <input
                required minLength={20} maxLength={60}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter store name (20–60 characters)"
              />

              <label>Store email</label>
              <input
                required type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="store@example.com"
              />

              <label>Store address</label>
              <textarea
                required maxLength={400}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Enter complete store address"
              />

              <label>Assign store owner (optional)</label>
              <select
                value={form.ownerId}
                onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
              >
                <option value="">No owner assigned</option>
                {owners.map((owner) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.name} — {owner.email}
                  </option>
                ))}
              </select>

              {owners.length === 0 && (
                <p className="store-form-hint">
                  No owner accounts found. You can create an OWNER account from User Management first.
                </p>
              )}

              <button className="admin-primary-btn modal-submit" disabled={saving}>
                {saving ? "Creating..." : "Create Store"}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedStore && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSelectedStore(null)}
        >
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">STORE DETAILS</span>
                <h2>{selectedStore.name}</h2>
              </div>
              <button className="modal-close" onClick={() => setSelectedStore(null)}>
                <X size={21}/>
              </button>
            </div>

            <div className="user-detail-list">
              <div><span>Email</span><strong>{selectedStore.email}</strong></div>
              <div><span>Address</span><strong>{selectedStore.address}</strong></div>
              <div><span>Owner</span><strong>
                {selectedStore.owner?.name || selectedStore.ownerName || "Unassigned"}
              </strong></div>
              <div><span>Overall rating</span><strong>
                {Number(selectedStore.averageRating ?? selectedStore.avgRating ?? 0).toFixed(1)} / 5
              </strong></div>
              <div><span>Total ratings</span><strong>
                {selectedStore.totalRatings ?? selectedStore._count?.ratings ?? 0}
              </strong></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Stores;
