
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  Clock,
  CheckCircle,
  FolderOpen,
  Plus,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import dashboardService from "../../services/dashboardService";

import "./employee.css";

const statCards = [
  {
    key: "myTotalTickets",
    label: "Total Tickets",
    icon: Ticket,
    color: "blue",
  },
  {
    key: "openTickets",
    label: "Open Tickets",
    icon: FolderOpen,
    color: "orange",
  },
  {
    key: "resolvedTickets",
    label: "Resolved Tickets",
    icon: CheckCircle,
    color: "green",
  },
  {
    key: "closedTickets",
    label: "Closed Tickets",
    icon: Clock,
    color: "purple",
  },
];

function EmployeeDashboard() {
  const { user } = useAuth();
  const { error } = useToast();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const response = await dashboardService.getDashboardData();

        if (isMounted) {
          setDashboardData(response?.data || response);
        }
      } catch (err) {
        if (isMounted) {
          setLoadError(
            err.response?.data?.message ||
              "Unable to load dashboard information."
          );

          error(
            err.response?.data?.message ||
              "Unable to load employee dashboard."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [error]);

  const summary = dashboardData?.summary || {};
  const recentTickets = dashboardData?.recentTickets || [];
  const recentlyUpdatedTickets =
    dashboardData?.recentlyUpdatedTickets || [];

  const getStatusClass = (status) => {
    const normalizedStatus = status?.toLowerCase().replace(/[\s_-]/g, "");

    const statusClasses = {
      open: "status-open",
      assigned: "status-assigned",
      inprogress: "status-in-progress",
      resolved: "status-resolved",
      closed: "status-closed",
      reopened: "status-reopened",
    };

    return statusClasses[normalizedStatus] || "status-default";
  };

  const getPriorityClass = (priority) => {
    const normalizedPriority = priority?.toLowerCase();

    const priorityClasses = {
      critical: "priority-critical",
      high: "priority-high",
      medium: "priority-medium",
      low: "priority-low",
    };

    return priorityClasses[normalizedPriority] || "priority-default";
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const renderTicketRows = (tickets) => {
    if (!tickets.length) {
      return (
        <div className="employee-empty-state">
          <Ticket size={30} />
          <p>No tickets available yet.</p>
        </div>
      );
    }

    return (
      <div className="employee-table-wrapper">
        <table className="employee-table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Subject</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>

          <tbody>
            {tickets.map((ticket, index) => (
              <tr key={ticket._id || ticket.id || index}>
                <td className="employee-ticket-number">
                  {ticket.ticketNumber || ticket.ticketId || "—"}
                </td>

                <td className="employee-ticket-subject">
                  {ticket.subject || ticket.title || "Untitled ticket"}
                </td>

                <td>
                  <span
                    className={`employee-badge ${getPriorityClass(
                      ticket.priority
                    )}`}
                  >
                    {ticket.priority || "—"}
                  </span>
                </td>

                <td>
                  <span
                    className={`employee-badge ${getStatusClass(
                      ticket.status
                    )}`}
                  >
                    {ticket.status || "—"}
                  </span>
                </td>

                <td>{formatDate(ticket.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="employee-dashboard-loading">
        <span className="employee-spinner" />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="employee-dashboard-error">
        <AlertCircle size={32} />
        <h3>Unable to load dashboard</h3>
        <p>{loadError}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="employee-dashboard">
      <div className="employee-welcome-section">
        <div>
          <span className="employee-welcome-label">
            EMPLOYEE WORKSPACE
          </span>

          <h1>
            Welcome back, {user?.fullName?.split(" ")[0] || "Employee"}!
          </h1>

          <p>
            Here's an overview of your support requests and recent activity.
          </p>
        </div>

        <Link
          to="/employee/tickets/create"
          className="employee-primary-button"
        >
          <Plus size={18} />
          Create Ticket
        </Link>
      </div>

      <div className="employee-stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="employee-stat-card" key={card.key}>
              <div className={`employee-stat-icon ${card.color}`}>
                <Icon size={22} />
              </div>

              <div className="employee-stat-details">
                <p>{card.label}</p>

                <h2>
                  {summary[card.key] ?? 0}
                </h2>
              </div>
            </div>
          );
        })}
      </div>

      <section className="employee-section">
        <div className="employee-section-header">
          <div>
            <h2>Recent Tickets</h2>
            <p>Your recently created support requests</p>
          </div>

          <Link to="/employee/tickets">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {renderTicketRows(recentTickets)}
      </section>

      <section className="employee-section">
        <div className="employee-section-header">
          <div>
            <h2>Recently Updated Tickets</h2>
            <p>Stay informed about your latest ticket updates</p>
          </div>
        </div>

        {renderTicketRows(recentlyUpdatedTickets)}
      </section>
    </div>
  );
}

export default EmployeeDashboard;
