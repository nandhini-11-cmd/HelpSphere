
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  Clock,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  Activity,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import dashboardService from "../../services/dashboardService";

import "./technician.css";

const statCards = [
  {
    key: "assignedTickets",
    label: "Total Assigned",
    icon: Ticket,
    color: "blue",
  },
  {
    key: "pendingTickets",
    label: "Pending Tickets",
    icon: Clock,
    color: "orange",
  },
  {
    key: "inProgressTickets",
    label: "In Progress",
    icon: Activity,
    color: "purple",
  },
  {
    key: "resolvedTickets",
    label: "Resolved Tickets",
    icon: CheckCircle,
    color: "green",
  },
  {
    key: "overdueAssignedTickets",
    label: "Overdue Tickets",
    icon: AlertTriangle,
    color: "red",
  },
];

function TechnicianDashboard() {
  const { user } = useAuth();
  const { error } = useToast();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await dashboardService.getDashboardData();

      setDashboardData(response?.data || response);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to load technician dashboard.";

      setLoadError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    // Fetch dashboard when the page is first mounted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summary = dashboardData?.summary || {};
  const priorityBreakdown = dashboardData?.priorityBreakdown || [];
  const recentlyAssignedTickets =
    dashboardData?.recentlyAssignedTickets || [];

  const getPriorityClass = (priority) => {
    const classes = {
      critical: "technician-priority-critical",
      high: "technician-priority-high",
      medium: "technician-priority-medium",
      low: "technician-priority-low",
    };

    return classes[priority?.toLowerCase()] ||
      "technician-priority-default";
  };

  const getStatusClass = (status) => {
    const classes = {
      assigned: "technician-status-assigned",
      in_progress: "technician-status-progress",
      resolved: "technician-status-resolved",
    };

    return classes[status] || "technician-status-default";
  };

  const formatStatus = (status) => {
    if (!status) return "—";

    return status
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const maxPriorityCount = Math.max(
    1,
    ...priorityBreakdown.map((item) => item.count || 0)
  );

  if (loading) {
    return (
      <div className="technician-dashboard-loading">
        <span className="technician-spinner" />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="technician-dashboard-error">
        <AlertCircle size={32} />
        <h3>Unable to load dashboard</h3>
        <p>{loadError}</p>

        <button type="button" onClick={fetchDashboard}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="technician-dashboard">

      {/* Welcome section */}
      <div className="technician-welcome-section">
        <div>
          <span className="technician-welcome-label">
            TECHNICIAN WORKSPACE
          </span>

          <h1>
            Welcome back, {user?.fullName?.split(" ")[0] || "Technician"}!
          </h1>

          <p>
            Track your assigned support requests and monitor your work progress.
          </p>
        </div>

        <button
          type="button"
          className="technician-refresh-button"
          onClick={fetchDashboard}
        >
          <RefreshCw size={16} />
          Refresh Dashboard
        </button>
      </div>

      {/* Statistics */}
      <div className="technician-stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="technician-stat-card" key={card.key}>
              <div className={`technician-stat-icon ${card.color}`}>
                <Icon size={22} />
              </div>

              <div className="technician-stat-details">
                <p>{card.label}</p>
                <h2>{summary[card.key] ?? 0}</h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* Priority breakdown */}
      <section className="technician-section">
        <div className="technician-section-header">
          <div>
            <h2>Tickets by Priority</h2>
            <p>Priority distribution of your assigned tickets</p>
          </div>
          <Activity size={20} />
        </div>

        {priorityBreakdown.length === 0 ? (
          <div className="technician-empty-state">
            <Ticket size={28} />
            <p>No assigned ticket data available.</p>
          </div>
        ) : (
          <div className="technician-priority-list">
            {["critical", "high", "medium", "low"].map((priority) => {
              const item = priorityBreakdown.find(
                (entry) => entry._id === priority
              );

              const count = item?.count || 0;
              const percentage =
                (count / maxPriorityCount) * 100;

              return (
                <div className="technician-priority-item" key={priority}>
                  <div className="technician-priority-label">
                    <span className={`technician-priority-dot ${priority}`} />
                    <span>{priority.charAt(0).toUpperCase() + priority.slice(1)}</span>
                    <strong>{count}</strong>
                  </div>

                  <div className="technician-priority-track">
                    <div
                      className={`technician-priority-fill ${priority}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently assigned tickets */}
      <section className="technician-section">
        <div className="technician-section-header">
          <div>
            <h2>Recently Assigned Tickets</h2>
            <p>Your latest assigned support requests</p>
          </div>

          <Link to="/technician/tickets">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {recentlyAssignedTickets.length === 0 ? (
          <div className="technician-empty-state">
            <Ticket size={30} />
            <p>You don't have any assigned tickets yet.</p>
          </div>
        ) : (
          <div className="technician-table-wrapper">
            <table className="technician-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Title</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Date</th>
                </tr>
              </thead>

              <tbody>
                {recentlyAssignedTickets.map((ticket, index) => (
                  <tr key={ticket._id || index}>
                    <td className="technician-ticket-number">
                      {ticket.ticketNumber || "—"}
                    </td>

                    <td className="technician-ticket-title">
                      {ticket.title || "Untitled ticket"}
                    </td>

                    <td>
                      <span
                        className={`technician-badge ${getPriorityClass(
                          ticket.priority
                        )}`}
                      >
                        {ticket.priority || "—"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`technician-badge ${getStatusClass(
                          ticket.status
                        )}`}
                      >
                        {formatStatus(ticket.status)}
                      </span>
                    </td>

                    <td>{formatDate(ticket.assignedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default TechnicianDashboard;
