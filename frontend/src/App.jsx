
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import AdminDashboard from "./pages/admin/AdminDashboard";
import UserDashboard from "./pages/user/UserDashboard";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import StoreList from "./pages/user/StoreList";
import Users from "./pages/admin/Users";
import Stores from "./pages/admin/Stores";
import OwnerRatings from "./pages/owner/OwnerRatings";
import MyRatings from "./pages/user/MyRatings";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<Users />} />
              <Route path="/admin/stores" element={<Stores />} />
            </Route>
          </Route>

         <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
            <Route element={<DashboardLayout />}>
                <Route path="/user" element={<UserDashboard />} />
                <Route path="/user/stores" element={<StoreList />} />
                <Route path="/user/ratings" element={<MyRatings />} />
            </Route>
            </Route>

          <Route element={<ProtectedRoute allowedRoles={["OWNER"]} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/owner" element={<OwnerDashboard />} />
              <Route path="/owner/ratings" element={<OwnerRatings />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
