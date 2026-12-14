import { useEffect, useState } from "react";
import { Store, Star, TrendingUp, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./user.css";

function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const response = await api.get("/user/stores");
        const result = response.data.data ?? response.data;
        const storeList = Array.isArray(result)
          ? result
          : result.stores ?? [];

        setStores(storeList);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchStores();
  }, []);

  const ratedStores = stores.filter(
    (store) => Number(store.userRating) > 0
  );

  const averageRating = ratedStores.length
    ? ratedStores.reduce(
        (sum, store) => sum + Number(store.userRating), 0
      ) / ratedStores.length
    : 0;

  if (loading) return <div className="user-page">Loading dashboard...</div>;

  return (
    <div className="user-page">
      <div className="user-heading">
        <div>
          <span className="user-eyebrow">OVERVIEW</span>
          <h1>Your Dashboard</h1>
          <p>Discover stores and share your ratings with the community.</p>
        </div>
        <Link to="/user/stores" className="user-primary-btn">
          Explore Stores <ArrowRight size={17} />
        </Link>
      </div>

      {error && <p className="user-error">{error}</p>}

      <div className="user-stats">
        <div className="user-stat-card">
          <div className="user-stat-icon purple"><Store /></div>
          <span>Available Stores</span>
          <h2>{stores.length}</h2>
          <p>Stores listed on RateHub</p>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon green"><Star /></div>
          <span>My Ratings</span>
          <h2>{ratedStores.length}</h2>
          <p>Stores you have rated</p>
        </div>

        <div className="user-stat-card">
          <div className="user-stat-icon orange"><TrendingUp /></div>
          <span>My Average Rating</span>
          <h2>{averageRating.toFixed(1)} <small>/ 5</small></h2>
          <p>Your average submitted rating</p>
        </div>
      </div>

      <section className="user-section">
        <div className="user-section-heading">
          <div>
            <h2>Recently Rated Stores</h2>
            <p>Your submitted ratings</p>
          </div>
          <Link to="/user/ratings">View all ratings <ArrowRight size={15} /></Link>
        </div>

        {ratedStores.length === 0 ? (
          <div className="user-empty">
            <Star size={30} />
            <h3>No ratings yet</h3>
            <p>Explore stores and submit your first rating.</p>
            <Link to="/user/stores" className="user-primary-btn">
              Explore Stores
            </Link>
          </div>
        ) : (
          <div className="user-rated-grid">
            {ratedStores.slice(0, 3).map((store) => (
              <div className="user-rated-card" key={store.id}>
                <div className="user-rated-icon"><Store /></div>
                <h3>{store.name}</h3>
                <p>{store.address}</p>
                <div className="user-rated-score">
                  <Star size={15} fill="currentColor" />
                  Your rating: {store.userRating} / 5
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default UserDashboard;