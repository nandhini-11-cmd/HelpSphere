
import { useState } from "react";
import {
  Menu,
  Bell,
  ChevronDown,
  UserRound,
  LogOut,
  Settings
} from "lucide-react";

function Navbar({
  user,
  onMenuClick,
  unreadCount = 0,
  onNotificationClick,
  onLogout,
  pageTitle = "Dashboard"
}) {
  const [profileOpen, setProfileOpen] = useState(false);

  const fullName = user?.fullName || "User";
  const role = user?.role || "employee";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const formattedRole = role.charAt(0).toUpperCase() + role.slice(1);

  const handleLogout = () => {
    setProfileOpen(false);
    onLogout?.();
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={23} />
        </button>

        <div className="navbar-heading">
          <h1>{pageTitle}</h1>
          <p>Welcome to HelpSphere</p>
        </div>
      </div>

      <div className="navbar-actions">
        <button
          type="button"
          className="navbar-notification-button"
          onClick={onNotificationClick}
          aria-label={`Notifications, ${unreadCount} unread`}
        >
          <Bell size={21} />

          {unreadCount > 0 && (
            <span className="notification-count">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="navbar-profile-wrapper">
          <button
            type="button"
            className="navbar-profile-button"
            onClick={() => setProfileOpen((previous) => !previous)}
            aria-expanded={profileOpen}
            aria-label="Open profile menu"
          >
            <div className="navbar-avatar">
              {initials || "U"}
            </div>

            <div className="navbar-user-info">
              <span className="navbar-user-name">{fullName}</span>
              <span className="navbar-user-role">{formattedRole}</span>
            </div>

            <ChevronDown
              size={17}
              className={profileOpen ? "profile-chevron-open" : ""}
            />
          </button>

          {profileOpen && (
            <>
              <button
                type="button"
                className="profile-dropdown-overlay"
                onClick={() => setProfileOpen(false)}
                aria-label="Close profile menu"
              />

              <div className="profile-dropdown">
                <div className="profile-dropdown-header">
                  <div className="navbar-avatar">
                    {initials || "U"}
                  </div>

                  <div>
                    <strong>{fullName}</strong>
                    <span>{user?.email || ""}</span>
                  </div>
                </div>

                <div className="profile-dropdown-divider" />

                <button
                  type="button"
                  className="profile-dropdown-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <UserRound size={17} />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  className="profile-dropdown-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <Settings size={17} />
                  <span>Account Settings</span>
                </button>

                <div className="profile-dropdown-divider" />

                <button
                  type="button"
                  className="profile-dropdown-item profile-logout"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  <span>Logout</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
