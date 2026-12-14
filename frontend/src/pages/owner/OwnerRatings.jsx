
import { useEffect, useState } from "react";
import {
  Star, Search, RefreshCw, ChevronLeft, ChevronRight
} from "lucide-react";
import api from "../../services/api";
import "./owner.css";

function OwnerRatings() {
  const [ratings, setRatings] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [storeId, setStoreId] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRatings = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/owner/ratings", {
        params: {
          page,
          limit: 10,
          sortBy,
          sortOrder,
          storeId: storeId || undefined,
        },
      });

      const root = response.data?.data ?? response.data;
      const list = Array.isArray(root)
        ? root
        : root.ratings ?? root.results ?? [];

      setRatings(list);
      const total = Number(root.total ?? list.length);
      setTotalPages(Number(
        root.totalPages ?? Math.max(1, Math.ceil(total / 10))
      ));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load ratings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRatings();
  }, [page, sortBy, sortOrder, storeId]);

  const filteredRatings = ratings.filter((item) => {
    const userName = item.user?.name ?? "";
    const email = item.user?.email ?? "";
    const storeName = item.store?.name ?? "";

    return `${userName} ${email} ${storeName}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  return (
    <div className="owner-page">
      <div className="owner-heading">
        <div>
          <span className="owner-eyebrow">CUSTOMER FEEDBACK</span>
          <h1>Customer Ratings</h1>
          <p>See how customers rate your stores.</p>
        </div>

        <button className="owner-refresh" onClick={fetchRatings} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="owner-rating-toolbar">
        <div className="owner-search">
          <Search size={18} />
          <input
            placeholder="Search customer or store..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
          <option value="rating:desc">Highest rating</option>
          <option value="rating:asc">Lowest rating</option>
        </select>
      </div>

      {error && <div className="owner-error">{error}</div>}

      <section className="owner-section">
        <div className="owner-section-heading">
          <div>
            <h2>All Customer Ratings</h2>
            <p>Ratings submitted for your stores</p>
          </div>
          <span>{filteredRatings.length} ratings shown</span>
        </div>

        {loading ? (
          <div className="owner-empty">Loading ratings...</div>
        ) : filteredRatings.length === 0 ? (
          <div className="owner-empty">
            <Star size={32} />
            <h3>No ratings found</h3>
            <p>Customer ratings will appear here when submitted.</p>
          </div>
        ) : (
          <div className="owner-rating-table-wrap">
            <table className="owner-rating-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Store</th>
                  <th>Rating</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {filteredRatings.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.user?.name ?? "Unknown"}</strong></td>
                    <td>{item.user?.email ?? "—"}</td>
                    <td>{item.store?.name ?? "—"}</td>
                    <td>
                      <span className="owner-rating">
                        <Star size={13} fill="currentColor" />
                        {item.rating} / 5
                      </span>
                    </td>
                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString("en-IN")
                        : "—"}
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
              <ChevronLeft size={17} /> Previous
            </button>
            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default OwnerRatings;
