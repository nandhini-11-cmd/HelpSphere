import { useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
} from "lucide-react";

import activityService from "../../services/activityService";
import { useToast } from "../../context/ToastContext";

import "./activity-log.css";

const actionLabels = {
  ticket_created: "Ticket Created",
  ticket_assigned: "Ticket Assigned",
  ticket_reassigned: "Ticket Reassigned",
  ticket_status_updated: "Ticket Status Updated",
  ticket_resolved: "Ticket Resolved",
  ticket_closed: "Ticket Closed",
  ticket_reopened: "Ticket Reopened",
  comment_added: "Comment Added",
  internal_note_added: "Internal Note Added",
  user_created: "User Created",
  user_status_updated: "User Status Updated",
  user_password_reset: "Password Reset",
  category_created: "Category Created",
  category_updated: "Category Updated",
  sla_policy_updated: "SLA Policy Updated",
};

function ActivityLog() {
  const { error } = useToast();

  const [activities, setActivities] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  });
  const [actionFilter, setActionFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const fetchActivities = async (page = 1) => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await activityService.getActivities({
        page,
        limit: 20,
        action: actionFilter === "all" ? undefined : actionFilter,
      });

      setActivities(response?.data || []);
      setPagination(
        response?.pagination || {
          currentPage: page,
          totalPages: 1,
        }
      );
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to load activity records.";

      setLoadError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchActivities(1);
    // Filter changes trigger a fresh first-page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionFilter]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const goToPage = (page) => {
    if (page < 1 || page > pagination.totalPages) return;
    fetchActivities(page);
  };

  if (loading && activities.length === 0) {
    return (
      <div className="activity-log-status">
        <span className="activity-log-spinner" />
        <p>Loading activity records...</p>
      </div>
    );
  }

  if (loadError && activities.length === 0) {
    return (
      <div className="activity-log-status activity-log-error">
        <AlertCircle size={32} />
        <h2>Unable to load activity logs</h2>
        <p>{loadError}</p>
        <button type="button" onClick={() => fetchActivities(1)}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="activity-log-page">
      <div className="activity-log-heading">
        <div>
          <span>ADMIN WORKSPACE</span>
          <h1>Activity & Audit Logs</h1>
          <p>Review system actions and ticket-related activity.</p>
        </div>
        <button type="button" onClick={() => fetchActivities(pagination.currentPage)}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section className="activity-log-panel">
        <div className="activity-log-toolbar">
          <div>
            <Filter size={17} />
            <h2>Activity Records</h2>
          </div>

          <select
            value={actionFilter}
            onChange={(event) => setActionFilter(event.target.value)}
            aria-label="Filter activity by action"
          >
            <option value="all">All Actions</option>
            {Object.entries(actionLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {activities.length === 0 ? (
          <div className="activity-log-empty">
            <p>No activity records found.</p>
          </div>
        ) : (
          <div className="activity-log-table-wrapper">
            <table className="activity-log-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Action</th>
                  <th>Description</th>
                  <th>Actor</th>
                  <th>Ticket</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((activity) => (
                  <tr key={activity._id}>
                    <td>{formatDate(activity.createdAt)}</td>
                    <td>
                      <span className="activity-log-action">
                        {actionLabels[activity.action] || activity.action}
                      </span>
                    </td>
                    <td>{activity.description}</td>
                    <td>
                      {activity.actor?.fullName || "System"}
                      {activity.actor?.role
                        ? ` (${activity.actor.role})`
                        : ""}
                    </td>
                    <td>
                      {activity.ticket?.ticketNumber || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="activity-log-pagination">
          <button
            type="button"
            disabled={pagination.currentPage <= 1}
            onClick={() => goToPage(pagination.currentPage - 1)}
          >
            <ChevronLeft size={16} />
            Previous
          </button>
          <span>
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={
              pagination.currentPage >= pagination.totalPages
            }
            onClick={() => goToPage(pagination.currentPage + 1)}
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}

export default ActivityLog;
