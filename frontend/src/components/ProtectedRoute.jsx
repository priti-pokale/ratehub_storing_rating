
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const rolePath = {
      ADMIN: "/admin",
      USER: "/user",
      OWNER: "/owner",
    };

    return <Navigate to={rolePath[user.role] || "/login"} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
