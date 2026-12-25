
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RoleRoute({ allowedRoles = [] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const dashboardPaths = {
      admin: "/admin/dashboard",
      technician: "/technician/dashboard",
      employee: "/employee/dashboard"
    };

    return (
      <Navigate
        to={dashboardPaths[user.role] || "/login"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default RoleRoute;
