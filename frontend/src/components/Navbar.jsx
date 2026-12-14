
import { Bell, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="dashboard-navbar">
      <div>
        <span className="navbar-greeting">Welcome back,</span>
        <strong>{user?.name}</strong>
      </div>

      <div className="navbar-actions">
        <button className="notification-button" aria-label="Notifications">
          <Bell size={19} />
        </button>
        <button className="logout-button" onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
