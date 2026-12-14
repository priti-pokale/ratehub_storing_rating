
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Star, ArrowRight } from "lucide-react";
import api from "../../services/api";
import "./Auth.css";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
  const user = await login(form);

  if (user.role === "ADMIN") navigate("/admin");
  else if (user.role === "OWNER") navigate("/owner");
  else navigate("/user");
} catch (err) {
  setError(
    err.response?.data?.message ||
    err.message ||
    "Unable to log in. Please try again."
  );
} finally {
  setLoading(false);
}
  };

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="brand">
          <div className="brand-icon"><Star size={23} fill="white" /></div>
          <span>RateHub</span>
        </div>

        <div className="visual-content">
          <span className="eyebrow">YOUR TRUSTED REVIEW COMMUNITY</span>
          <h1>Every rating<br />tells a story.</h1>
          <p>
            Discover great stores, share your experiences,
            and help others make better decisions.
          </p>

          <div className="visual-rating">
            <div className="rating-stars">★★★★★</div>
            <span>Real experiences. Honest ratings.</span>
          </div>
        </div>

        <div className="visual-footer">
          © 2026 RateHub. Built on trust.
        </div>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-container">
          <div className="mobile-brand">
            <Star size={22} /> RateHub
          </div>

          <span className="form-label">WELCOME BACK</span>
          <h2>Sign in to RateHub</h2>
          <p className="form-subtitle">
            Enter your details to access your account.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <div className="input-wrapper">
              <Mail size={19} />
              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Lock size={19} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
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

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create account</Link>
          </p>

          <p className="auth-security">
            Your account and ratings are protected.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
