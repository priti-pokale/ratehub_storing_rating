
import { useEffect, useState } from "react";
import {
  Search, Plus, Users as UsersIcon, RefreshCw,
  ChevronLeft, ChevronRight, X, Eye
} from "lucide-react";
import api from "../../services/api";
import "./admin.css";

const initialForm = {
  name: "",
  email: "",
  address: "",
  password: "",
  role: "USER",
};

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const limit = 10;

  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        page,
        limit,
        sortBy,
        sortOrder,
      };

      if (search.trim()) params.search = search.trim();
      if (role) params.role = role;

      const response = await api.get("/admin/users", { params });
      const root = response.data?.data ?? response.data;
      const list = Array.isArray(root)
        ? root
        : root.users ?? root.results ?? [];

      setUsers(list);
      setTotalUsers(Number(root.total ?? root.totalUsers ?? list.length));
      setTotalPages(
        Number(root.totalPages ?? Math.max(1, Math.ceil(
          Number(root.total ?? list.length) / limit
        )))
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, role, sortBy, sortOrder, search]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setMessage("");

    if (form.name.trim().length < 20 || form.name.trim().length > 60) {
      setMessage("Name must contain between 20 and 60 characters.");
      return;
    }

    if (form.password.length < 8 || form.password.length > 16 ||
        !/[A-Z]/.test(form.password) ||
        !/[^A-Za-z0-9]/.test(form.password)) {
      setMessage(
        "Password must be 8–16 characters with an uppercase and special character."
      );
      return;
    }

    setSaving(true);

    try {
      await api.post("/admin/users", {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
      });

      setShowForm(false);
      setForm(initialForm);
      setMessage("User created successfully.");
      setPage(1);
      await fetchUsers();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Unable to create user."
      );
    } finally {
      setSaving(false);
    }
  };

  const changeSort = (value) => {
    if (sortBy === value) {
      setSortOrder((current) => current === "asc" ? "desc" : "asc");
    } else {
      setSortBy(value);
      setSortOrder("asc");
    }
    setPage(1);
  };

  return (
    <div className="admin-page">
      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">MANAGEMENT</span>
          <h1>User Management</h1>
          <p>View, search and manage RateHub users.</p>
        </div>

        <button className="admin-primary-btn" onClick={() => {
          setMessage("");
          setShowForm(true);
        }}>
          <Plus size={17} /> Add User
        </button>
      </div>

      <div className="users-summary">
        <div className="users-summary-icon">
          <UsersIcon size={23} />
        </div>
        <div>
          <span>Total registered users</span>
          <h2>{totalUsers}</h2>
        </div>
        <button className="admin-refresh" onClick={fetchUsers} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="users-toolbar">
        <div className="users-search">
          <Search size={18} />
          <input
            placeholder="Search users by name, email or address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select value={role} onChange={(e) => {
          setRole(e.target.value);
          setPage(1);
        }}>
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
          <option value="OWNER">Owner</option>
        </select>

        <select value={`${sortBy}:${sortOrder}`} onChange={(e) => {
          const [field, order] = e.target.value.split(":");
          setSortBy(field);
          setSortOrder(order);
          setPage(1);
        }}>
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="name:asc">Name A–Z</option>
          <option value="name:desc">Name Z–A</option>
          <option value="email:asc">Email A–Z</option>
          <option value="email:desc">Email Z–A</option>
        </select>
      </div>

      {message && !showForm && (
        <div className="admin-success-message">{message}</div>
      )}

      {error && <div className="admin-error">{error}</div>}

      <div className="users-table-card">
        <div className="users-table-heading">
          <div>
            <h2>All Users</h2>
            <p>Registered accounts and their roles</p>
          </div>
          <span>{totalUsers} users</span>
        </div>

        {loading ? (
          <div className="users-empty">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="users-empty">
            <UsersIcon size={34} />
            <h3>No users found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="users-table-scroll">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-table-name">
                        <div className="user-avatar">
                          {user.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <strong>{user.name}</strong>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td className="user-address-cell">{user.address}</td>
                    <td>
                      <span className={`role-badge ${user.role?.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>
                      <button
                        className="user-view-btn"
                        onClick={() => setSelectedUser(user)}
                        title="View user"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="users-pagination">
          <span>
            Page {page} of {totalPages}
          </span>
          <div>
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={17} /> Previous
            </button>
            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">NEW ACCOUNT</span>
                <h2>Create User</h2>
                <p>Add a new account to RateHub.</p>
              </div>
              <button className="modal-close" onClick={() => setShowForm(false)}>
                <X size={21} />
              </button>
            </div>

            {message && <div className="admin-error">{message}</div>}

            <form onSubmit={handleCreateUser}>
              <label>Full name</label>
              <input
                required minLength={20} maxLength={60}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter full name (20–60 characters)"
              />

              <label>Email address</label>
              <input
                required type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
              />

              <label>Address</label>
              <textarea
                required maxLength={400}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Enter address"
              />

              <label>Password</label>
              <input
                required type="password" minLength={8} maxLength={16}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="8–16 characters"
              />

              <label>Account role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="USER">USER</option>
                <option value="OWNER">OWNER</option>
                <option value="ADMIN">ADMIN</option>
              </select>

              <button className="admin-primary-btn modal-submit" disabled={saving}>
                {saving ? "Creating..." : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="admin-modal user-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">ACCOUNT DETAILS</span>
                <h2>User Information</h2>
              </div>
              <button className="modal-close" onClick={() => setSelectedUser(null)}>
                <X size={21} />
              </button>
            </div>
            <div className="user-detail-list">
              <div><span>Name</span><strong>{selectedUser.name}</strong></div>
              <div><span>Email</span><strong>{selectedUser.email}</strong></div>
              <div><span>Address</span><strong>{selectedUser.address}</strong></div>
              <div><span>Role</span><strong>{selectedUser.role}</strong></div>
              <div><span>Joined</span><strong>
                {selectedUser.createdAt
                  ? new Date(selectedUser.createdAt).toLocaleString()
                  : "—"}
              </strong></div>
            </div>
            <p className="user-detail-note">
              This is the account information returned by the user listing API.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
