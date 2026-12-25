import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ForcePasswordChangeRoute() {
  const { user } = useAuth();
  const location = useLocation();

  if (user?.mustChangePassword) {
    return (
      <Navigate
        to="/change-password"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

export default ForcePasswordChangeRoute;