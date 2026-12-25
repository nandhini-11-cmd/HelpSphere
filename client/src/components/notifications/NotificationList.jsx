import { CheckCheck, Inbox } from "lucide-react";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function NotificationList({
  notifications,
  loading,
  onMarkRead,
  onMarkAll,
  onClose,
}) {
  return (
    <div className="notification-list">
      <div className="notification-list-header">
        <div>
          <h2>Notifications</h2>
          <p>Recent account and ticket updates</p>
        </div>

        {notifications.length > 0 && (
          <button type="button" onClick={onMarkAll}>
            <CheckCheck size={15} />
            Mark all read
          </button>
        )}
      </div>

      <div className="notification-list-body">
        {loading ? (
          <div className="notification-list-empty">
            <span className="notification-list-spinner" />
            <p>Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notification-list-empty">
            <Inbox size={28} />
            <p>No notifications yet.</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <button
              type="button"
              key={notification._id}
              className={`notification-item ${
                notification.isRead ? "read" : "unread"
              }`}
              onClick={() => {
                onMarkRead(notification._id);
                onClose();
              }}
            >
              <span className="notification-item-dot" />
              <span>
                <strong>{notification.title}</strong>
                <p>{notification.message}</p>
                {notification.ticket?.ticketNumber && (
                  <small>Ticket {notification.ticket.ticketNumber}</small>
                )}
                <time>{formatDate(notification.createdAt)}</time>
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default NotificationList;