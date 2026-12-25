
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  Users,
  FolderKanban,
  ChartNoAxesCombined,
  ClipboardList,
  Settings,
  X,
  Headset,
  Activity
} from "lucide-react";

const navigationByRole = {
  admin: [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "All Tickets", path: "/admin/tickets", icon: Ticket },
    { label: "Assignments", path: "/admin/assignments", icon: ClipboardList },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "Categories", path: "/admin/categories", icon: FolderKanban },
    { label: "SLA Management", path: "/admin/sla", icon: Settings },
    { label: "Analytics", path: "/admin/analytics", icon: ChartNoAxesCombined },
    { label: "Activity Logs", path: "/admin/activity", icon: Activity },
    { label: "Profile", path: "/admin/profile", icon: Users }
  ],

  technician: [
    { label: "Dashboard", path: "/technician/dashboard", icon: LayoutDashboard },
    { label: "Assigned Tickets", path: "/technician/tickets", icon: Ticket },
    { label: "Profile", path: "/technician/profile", icon: Users }
  ],

  employee: [
    { label: "Dashboard", path: "/employee/dashboard", icon: LayoutDashboard },
    { label: "Create Ticket", path: "/employee/tickets/create", icon: Ticket },
    { label: "My Tickets", path: "/employee/tickets", icon: ClipboardList },
    { label: "Profile", path: "/employee/profile", icon: Users }
  ]
};

function Sidebar({ role = "employee", isOpen = false, onClose }) {
  const navigation = navigationByRole[role] || navigationByRole.employee;

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Headset size={23} />
          </div>

          <div className="brand-info">
            <h2>HelpSphere</h2>
            <span>IT Support Portal</span>
          </div>

          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-section-label">WORKSPACE</p>

          <nav className="sidebar-navigation">
            {navigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-icon">
            <Headset size={18} />
          </div>
          <div>
            <p>HelpSphere Support</p>
            <span>IT Service Management</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
