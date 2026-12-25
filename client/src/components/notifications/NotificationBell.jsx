import { useState } from "react";
import { Bell } from "lucide-react";

import { useNotifications } from "../../context/NotificationContext";
import NotificationList from "./NotificationList";

import "./notification.css";

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const {
    notifications,
    unreadCount,
    loading,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = useNotifications();

  return (
    <div className="notification-bell-wrapper">
      <button
        type="button"
        className="navbar-notification-button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
      >
        <Bell size={21} />
        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            className="notification-dropdown-overlay"
            onClick={() => setOpen(false)}
            aria-label="Close notifications"
          />
          <NotificationList
            notifications={notifications}
            loading={loading}
            onMarkRead={markNotificationAsRead}
            onMarkAll={markAllNotificationsAsRead}
            onClose={() => setOpen(false)}
          />
        </>
      )}
    </div>
  );
}

export default NotificationBell;