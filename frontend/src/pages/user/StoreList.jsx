
import { useEffect, useState } from "react";
import { Search, MapPin, Star } from "lucide-react";
import api from "../../services/api";
import "../../store.css";

function StoreList() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchStores = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/user/stores", {
        params: { search: search.trim() },
      });

      const result = response.data?.data ?? response.data;
      setStores(Array.isArray(result) ? result : result.stores || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load stores.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchStores, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const handleRating = async (store) => {
    if (!store.selectedRating) {
      setMessage("Please select a rating between 1 and 5.");
      return;
    }

    setSavingId(store.id);
    setMessage("");

    try {
      const payload = { rating: Number(store.selectedRating) };

      if (store.userRating) {
        await api.put(`/user/stores/${store.id}/ratings`, payload);
        setMessage("Your rating was updated successfully!");
      } else {
        await api.post(`/user/stores/${store.id}/ratings`, payload);
        setMessage("Your rating was submitted successfully!");
      }

      await fetchStores();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to save your rating."
      );
    } finally {
      setSavingId(null);
    }
  };

  const selectRating = (storeId, rating) => {
    setStores((current) =>
      current.map((store) =>
        store.id === storeId
          ? { ...store, selectedRating: rating }
          : store
      )
    );
  };

  return (
    <div className="store-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">DISCOVER</span>
          <h1>Explore Stores</h1>
          <p>Find stores, discover ratings and share your experience.</p>
        </div>
      </div>

      <div className="store-search">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search by store name or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {message && <div className="rating-message">{message}</div>}

      {loading ? (
        <p className="store-message">Loading stores...</p>
      ) : error ? (
        <p className="store-message error">{error}</p>
      ) : stores.length === 0 ? (
        <div className="empty-stores">
          <Search size={35} />
          <h3>No stores found</h3>
          <p>Try searching with a different name or address.</p>
        </div>
      ) : (
        <div className="store-grid">
          {stores.map((store) => {
            const selectedRating =
              store.selectedRating ?? store.userRating ?? 0;

            return (
              <article className="store-card" key={store.id}>
                <div className="store-card-top">
                  <div className="store-icon">
                    <Star size={22} />
                  </div>
                  <span className="rating-pill">
                    ★ {Number(store.averageRating || 0).toFixed(1)}
                  </span>
                </div>

                <h3>{store.name}</h3>

                <div className="store-address">
                  <MapPin size={15} />
                  <span>{store.address}</span>
                </div>

                <div className="store-rating-info">
                  <span>Overall rating</span>
                  <strong>
                    {Number(store.averageRating || 0).toFixed(1)} / 5
                  </strong>
                </div>

                <div className="store-rating-info">
                  <span>Your rating</span>
                  <strong>
                    {store.userRating
                      ? `${store.userRating} / 5`
                      : "Not rated"}
                  </strong>
                </div>

                <div className="rating-selector">
                  <p>{store.userRating ? "Update your rating" : "Rate this store"}</p>

                  <div className="rating-stars-select">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        className={rating <= selectedRating ? "selected" : ""}
                        onClick={() => selectRating(store.id, rating)}
                        aria-label={`Rate ${rating} out of 5`}
                      >
                        ★
                      </button>
                    ))}
                  </div>

                  <button
                    className="rating-submit"
                    onClick={() => handleRating(store)}
                    disabled={savingId === store.id || !selectedRating}
                  >
                    {savingId === store.id
                      ? "Saving..."
                      : store.userRating
                        ? "Update Rating"
                        : "Submit Rating"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default StoreList;
