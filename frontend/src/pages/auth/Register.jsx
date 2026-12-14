
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User, Mail, Lock, MapPin, Eye, EyeOff, ArrowRight, Star
} from "lucide-react";
import api from "../../services/api";
import "./Auth.css";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (form.name.trim().length < 20 || form.name.trim().length > 60) {
      return "Name must be between 20 and 60 characters.";
    }

    if (form.address.trim().length > 400) {
      return "Address cannot exceed 400 characters.";
    }

    if (form.password.length < 8 || form.password.length > 16) {
      return "Password must be between 8 and 16 characters.";
    }

    if (!/[A-Z]/.test(form.password)) {
      return "Password must contain at least one uppercase letter.";
    }

    if (!/[^A-Za-z0-9]/.test(form.password)) {
      return "Password must contain at least one special character.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
      });

      navigate("/login", {
        state: { message: "Account created successfully. Please sign in." },
      });
    } catch (err) {
      const data = err.response?.data;
      const message =
        data?.message ||
        data?.errors?.[0]?.message ||
        "Registration failed. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="brand">
          <div className="brand-icon">
            <Star size={23} fill="white" />
          </div>
          <span>RateHub</span>
        </div>

        <div className="visual-content">
          <span className="eyebrow">JOIN THE COMMUNITY</span>
          <h1>Your voice.<br />Your rating.<br />Your impact.</h1>
          <p>
            Create your account and become part of a community
            that values honest experiences and trusted reviews.
          </p>

          <div className="visual-rating">
            <div className="rating-stars">★★★★★</div>
            <span>Discover. Rate. Make a difference.</span>
          </div>
        </div>

        <div className="visual-footer">
          © 2026 RateHub. Built on trust.
        </div>
      </section>

      <section className="auth-form-section register-section">
        <div className="auth-form-container">
          <div className="mobile-brand">
            <Star size={22} /> RateHub
          </div>

          <span className="form-label">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="form-subtitle">
            Join RateHub and start sharing your experiences.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label htmlFor="name">Full name</label>
            <div className="input-wrapper">
              <User size={19} />
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                minLength={20}
                maxLength={60}
                required
              />
            </div>
            <p className="field-hint">20–60 characters</p>

            <label htmlFor="register-email">Email address</label>
            <div className="input-wrapper">
              <Mail size={19} />
              <input
                id="register-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="address">Address</label>
            <div className="input-wrapper">
              <MapPin size={19} />
              <input
                id="address"
                name="address"
                type="text"
                placeholder="Enter your address"
                value={form.address}
                onChange={handleChange}
                maxLength={400}
                required
              />
            </div>

            <label htmlFor="register-password">Password</label>
            <div className="input-wrapper">
              <Lock size={19} />
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                maxLength={16}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <p className="field-hint">
              8–16 characters, one uppercase letter and one special character.
            </p>

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>

          <p className="auth-security">
            Your account and ratings are protected.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Register;
