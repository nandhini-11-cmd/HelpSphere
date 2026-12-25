
import "./layout.css";
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const pageTitles = {
  dashboard: "Dashboard",
  tickets: "Tickets",
  create: "Create Ticket",
  assignments: "Assignments",
  users: "User Management",
  categories: "Category Management",
  sla: "SLA Management",
  analytics: "Analytics",
  profile: "My Profile"
};

function DashboardLayout({
  user,
  unreadCount = 0,
  onLogout,
  onNotificationClick
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const location = useLocation();

  const currentPage = location.pathname
    .split("/")
    .filter(Boolean)
    .pop();

  const pageTitle = pageTitles[currentPage] || "HelpSphere";

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        role={user?.role}
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      <div className="dashboard-main">
        <Navbar
          user={user}
          pageTitle={pageTitle}
          unreadCount={unreadCount}
          onMenuClick={() => setSidebarOpen(true)}
          onNotificationClick={onNotificationClick}
          onLogout={onLogout}
        />

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
