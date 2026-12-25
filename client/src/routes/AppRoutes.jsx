import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import Login from "../features/auth/Login";
import Register from "../features/auth/Register";
import ChangePassword from "../features/auth/ChangePassword";
import AdminDashboard from "../features/admin/AdminDashboard";
import DashboardLayout from "../components/layout/DashboardLayout";
import EmployeeDashboard from "../features/employee/EmployeeDashboard";
import MyTickets from "../features/employee/MyTickets";
import CreateTicket from "../features/employee/CreateTicket";
import AdminTickets from "../features/admin/AdminTickets";
import AdminUsers from "../features/admin/AdminUsers";
import ProtectedRoute from "./ProtectedRoute";
import TechnicianDashboard from "../features/technician/TechnicianDashboard";
import TicketDetails from "../features/employee/TicketDetails";
import RoleRoute from "./RoleRoute";
import ForcePasswordChangeRoute from "./ForcePasswordChangeRoute";
import AssignedTickets from "../features/technician/AssignedTickets";
import TechnicianTicketDetails from "../features/technician/TechnicianTicketDetails";
// Temporary pages – actual modules will be added next.
function ComingSoon({ title }) {
  return (
    <div className="page-placeholder">
      <h2>{title}</h2>
      <p>This module is under development.</p>
    </div>
  );
}

// Shared dashboard layout with authentication details.
function DashboardShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <DashboardLayout
      user={user}
      onLogout={handleLogout}
    />
  );
}

// Redirect users to their own dashboard.
function HomeRedirect() {
  const { user } = useAuth();

  const dashboardPaths = {
    admin: "/admin/dashboard",
    technician: "/technician/dashboard",
    employee: "/employee/dashboard",
  };

  return (
    <Navigate
      to={dashboardPaths[user?.role] || "/login"}
      replace
    />
  );
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ComingSoon title="Forgot Password" />}
        />

        {/* Authentication required */}
        <Route element={<ProtectedRoute />}>

          {/* Password change is accessible to every authenticated user */}
          <Route
            path="/change-password"
            element={<ChangePassword />}
          />

          {/* Temporary-password restriction */}
          <Route element={<ForcePasswordChangeRoute />}>

            {/* Home redirect */}
            <Route path="/" element={<HomeRedirect />} />

            {/* Shared dashboard layout */}
            <Route element={<DashboardShell />}>

              {/* Admin routes */}
              <Route element={<RoleRoute allowedRoles={["admin"]} />}>
                <Route
  path="/admin/dashboard"
  element={<AdminDashboard />}
/>

                <Route
  path="/admin/tickets"
  element={<AdminTickets />}
/>

                <Route
                  path="/admin/assignments"
                  element={<ComingSoon title="Assignments" />}
                />

                <Route path="/admin/users" element={<AdminUsers />} />

                <Route
                  path="/admin/categories"
                  element={<ComingSoon title="Category Management" />}
                />

                <Route
                  path="/admin/sla"
                  element={<ComingSoon title="SLA Management" />}
                />

                <Route
                  path="/admin/analytics"
                  element={<ComingSoon title="Analytics" />}
                />
              </Route>

              {/* Technician routes */}
              <Route element={<RoleRoute allowedRoles={["technician"]} />}>
                <Route
  path="/technician/dashboard"
  element={<TechnicianDashboard />}
/>

               <Route
  path="/technician/tickets"
  element={<AssignedTickets />}
/>
<Route
  path="/technician/tickets/:ticketId"
  element={<TechnicianTicketDetails />}
/>

                <Route
                  path="/technician/profile"
                  element={<ComingSoon title="Technician Profile" />}
                />
              </Route>

              {/* Employee routes */}
              <Route element={<RoleRoute allowedRoles={["employee"]} />}>
                <Route
  path="/employee/dashboard"
  element={<EmployeeDashboard />}
/>

                <Route
                  path="/employee/tickets/create"
                  element={<CreateTicket />}
                />

                <Route
  path="/employee/tickets"
  element={<MyTickets />}
/>
<Route
  path="/employee/tickets/:ticketId"
  element={<TicketDetails />}
/>

                <Route
                  path="/employee/profile"
                  element={<ComingSoon title="Employee Profile" />}
                />
              </Route>

            </Route>
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;