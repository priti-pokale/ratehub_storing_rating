
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Store,
  Star,
  ClipboardList,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { user } = useAuth();

  const links = {
    ADMIN: [
      { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
      { label: "Users", path: "/admin/users", icon: Users },
      { label: "Stores", path: "/admin/stores", icon: Store },
    ],
    USER: [
      { label: "Dashboard", path: "/user", icon: LayoutDashboard },
      { label: "Explore Stores", path: "/user/stores", icon: Store },
      { label: "My Ratings", path: "/user/ratings", icon: Star },
    ],
    OWNER: [
      { label: "Dashboard", path: "/owner", icon: LayoutDashboard },
      { label: "Ratings", path: "/owner/ratings", icon: ClipboardList },
    ],
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-logo"><Star fill="white" /></span>
        <span>RateHub</span>
      </div>

      <p className="sidebar-section">WORKSPACE</p>

      <nav className="sidebar-links">
        {(links[user?.role] || []).map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === `/${user?.role?.toLowerCase()}`}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-avatar">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <div>
          <strong>{user?.name}</strong>
          <small>{user?.role}</small>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
