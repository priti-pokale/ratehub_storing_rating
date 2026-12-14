
import { useEffect, useState } from "react";
import {
  Users,
  Store,
  Star,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./admin.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    users: 0,
    stores: 0,
    ratings: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/dashboard");
      const result = response.data.statistics;

        setStats({
        users: Number(result.totalUsers || 0),
        stores: Number(result.totalStores || 0),
        ratings: Number(result.totalRatings || 0),
        });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const cards = [
    {
      title: "Total Users",
      value: stats.users,
      icon: Users,
      color: "blue",
      description: "Registered platform users",
    },
    {
      title: "Total Stores",
      value: stats.stores,
      icon: Store,
      color: "green",
      description: "Stores listed on RateHub",
    },
    {
      title: "Total Ratings",
      value: stats.ratings,
      icon: Star,
      color: "orange",
      description: "Ratings submitted by users",
    },
  ];

  return (
    <div className="admin-page">
      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">OVERVIEW</span>
          <h1>Admin Dashboard</h1>
          <p>Monitor and manage your RateHub platform.</p>
        </div>

        <button
          className="admin-refresh"
          onClick={fetchDashboard}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="admin-error">
          {error}
          <button onClick={fetchDashboard}>Try again</button>
        </div>
      )}

      <div className="admin-stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="admin-stat-card" key={card.title}>
              <div className="admin-stat-top">
                <div className={`admin-stat-icon ${card.color}`}>
                  <Icon size={22} />
                </div>
                <TrendingUp size={18} className="admin-trend-icon" />
              </div>

              <p>{card.title}</p>
              <h2>
                {loading ? "..." : card.value.toLocaleString("en-IN")}
              </h2>
              <span>{card.description}</span>
            </div>
          );
        })}
      </div>

      <section className="admin-quick-section">
        <div className="admin-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Manage the important areas of your platform.</p>
          </div>
        </div>

        <div className="admin-action-grid">
          <button
            className="admin-action-card"
            onClick={() => navigate("/admin/users")}
          >
            <div className="admin-action-icon blue">
              <Users size={22} />
            </div>
            <div>
              <h3>Manage Users</h3>
              <p>View, search and manage registered users.</p>
            </div>
            <ArrowUpRight size={19} />
          </button>

          <button
            className="admin-action-card"
            onClick={() => navigate("/admin/stores")}
          >
            <div className="admin-action-icon green">
              <Store size={22} />
            </div>
            <div>
              <h3>Manage Stores</h3>
              <p>View and create stores on RateHub.</p>
            </div>
            <ArrowUpRight size={19} />
          </button>
        </div>
      </section>

      <div className="admin-footer-note">
        <Star size={17} />
        <span>RateHub administration • Platform overview</span>
      </div>
    </div>
  );
}

export default AdminDashboard;
