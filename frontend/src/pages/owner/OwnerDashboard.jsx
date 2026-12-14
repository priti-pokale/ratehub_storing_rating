
import { useEffect, useState } from "react";
import { Store, Star, TrendingUp, RefreshCw } from "lucide-react";
import api from "../../services/api";
import "./owner.css";

function OwnerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/owner/dashboard");
      const result = response.data.data ?? response.data;

        setDashboard({
        ...result,
        ...(result.statistics ?? {}),
        });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <div className="owner-page">Loading dashboard...</div>;

  if (error) {
    return (
      <div className="owner-page">
        <p className="owner-error">{error}</p>
        <button className="owner-refresh" onClick={fetchDashboard}>
          <RefreshCw size={16} /> Try again
        </button>
      </div>
    );
  }

  const stores = dashboard?.stores ?? [];
  const totalRatings = Number(
    dashboard?.totalRatings ?? stores.reduce(
      (sum, store) => sum + Number(store.totalRatings ?? 0), 0
    )
  );
  const averageRating = Number(
  dashboard?.averageRating ??
  dashboard?.averageStoreRating ??
  0
);

  return (
    <div className="owner-page">
      <div className="owner-heading">
        <div>
          <span className="owner-eyebrow">OVERVIEW</span>
          <h1>Store Owner Dashboard</h1>
          <p>Track your store performance and customer feedback.</p>
        </div>
        <button className="owner-refresh" onClick={fetchDashboard}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="owner-stats">
        <div className="owner-stat-card">
          <div className="owner-stat-icon purple"><Store /></div>
          <span>My Stores</span>
          <h2>{stores.length}</h2>
          <p>Stores assigned to you</p>
        </div>

        <div className="owner-stat-card">
          <div className="owner-stat-icon green"><Star /></div>
          <span>Total Ratings</span>
          <h2>{totalRatings}</h2>
          <p>Customer ratings received</p>
        </div>

        <div className="owner-stat-card">
          <div className="owner-stat-icon orange"><TrendingUp /></div>
          <span>Average Rating</span>
          <h2>{averageRating.toFixed(1)} <small>/ 5</small></h2>
          <p>Overall store performance</p>
        </div>
      </div>

      <section className="owner-section">
        <div className="owner-section-heading">
          <div>
            <h2>My Stores</h2>
            <p>Performance of your registered stores</p>
          </div>
          <span>{stores.length} stores</span>
        </div>

        {stores.length === 0 ? (
          <div className="owner-empty">No stores are assigned to your account yet.</div>
        ) : (
          <div className="owner-store-grid">
            {stores.map((store) => (
              <div className="owner-store-card" key={store.id}>
                <div className="owner-store-top">
                  <div className="owner-store-icon"><Store /></div>
                  <span className="owner-rating">
                    <Star size={14} fill="currentColor" />
                    {Number(store.averageRating ?? store.avgRating ?? 0).toFixed(1)}
                  </span>
                </div>
                <h3>{store.name}</h3>
                <p>{store.address}</p>
                <div className="owner-store-bottom">
                  <span>Customer ratings</span>
                  <strong>{store.totalRatings ?? 0}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default OwnerDashboard;
