import { useEffect, useState } from "react";
import { Star, Store } from "lucide-react";
import api from "../../services/api";
import "./user.css";

function MyRatings() {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRatings = async () => {
      try {
        const response = await api.get("/user/stores");
        const result = response.data.data ?? response.data;
        const stores = Array.isArray(result)
          ? result
          : result.stores ?? [];

        setRatings(stores.filter((store) => Number(store.userRating) > 0));
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your ratings.");
      } finally {
        setLoading(false);
      }
    };

    fetchRatings();
  }, []);

  if (loading) return <div className="user-page">Loading your ratings...</div>;

  return (
    <div className="user-page">
      <div className="user-heading">
        <div>
          <span className="user-eyebrow">YOUR ACTIVITY</span>
          <h1>My Ratings</h1>
          <p>View all the ratings you have submitted.</p>
        </div>
      </div>

      {error && <p className="user-error">{error}</p>}

      <section className="user-section">
        <div className="user-section-heading">
          <div>
            <h2>Your Submitted Ratings</h2>
            <p>{ratings.length} stores rated</p>
          </div>
        </div>

        {ratings.length === 0 ? (
          <div className="user-empty">
            <Star size={30} />
            <h3>No ratings found</h3>
            <p>Your submitted ratings will appear here.</p>
          </div>
        ) : (
          <div className="user-rated-grid">
            {ratings.map((store) => (
              <div className="user-rated-card" key={store.id}>
                <div className="user-rated-icon"><Store /></div>
                <h3>{store.name}</h3>
                <p>{store.address}</p>
                <div className="user-rated-score">
                  <Star size={15} fill="currentColor" />
                  Your rating: {store.userRating} / 5
                </div>
                <p>
                  Overall store rating:{" "}
                  {Number(store.averageRating ?? 0).toFixed(1)} / 5
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default MyRatings;