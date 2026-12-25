import { useCallback, useEffect, useState } from "react";
import {
  Ticket,
  FolderOpen,
  CheckCircle,
  AlertTriangle,
  UserX,
  Users,
  Clock,
  RefreshCw,
  AlertCircle,
  Activity,
  ShieldCheck,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import dashboardService from "../../services/dashboardService";

import "./admin-dashboard.css";

const PRIORITY_COLORS = {
  critical: "#dc2626",
  high: "#ea580c",
  medium: "#2563eb",
  low: "#16a34a",
};

const statCards = [
  {
    key: "totalTickets",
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
    key: "overdueTickets",
    label: "Overdue Tickets",
    icon: AlertTriangle,
    color: "red",
  },
  {
    key: "unassignedTickets",
    label: "Unassigned Tickets",
    icon: UserX,
    color: "purple",
  },
];

function AdminDashboard({ analyticsOnly = false }) {
  const { user } = useAuth();
  const { error } = useToast();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await dashboardService.getDashboardData();

      // The API response contains the dashboard data inside response.data.
      setDashboardData(response?.data || response);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to load admin dashboard information.";

      setLoadError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  }, [error]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, [fetchDashboard]);

  const summary = dashboardData?.summary || {};

  const priorityData = (dashboardData?.ticketsByPriority || []).map(
    (item) => ({
      name:
        item._id?.charAt(0).toUpperCase() +
        item._id?.slice(1),
      priority: item._id,
      count: item.count || 0,
    })
  );

  const workloadData = (dashboardData?.technicianWorkload || []).map(
    (item) => ({
      name: item.technician?.fullName || "Technician",
      pending: item.pendingTickets || 0,
      inProgress: item.inProgressTickets || 0,
    })
  );

  const slaCompliance = dashboardData?.slaCompliance || {};
  const responseSLA = slaCompliance.response || {};
  const resolutionSLA = slaCompliance.resolution || {};

  const recentTickets = dashboardData?.recentTicketActivity || [];

  const getStatusClass = (status) => {
    const normalizedStatus = status?.toLowerCase().replace(/[\s_-]/g, "");

    const statusClasses = {
      open: "admin-status-open",
      assigned: "admin-status-assigned",
      inprogress: "admin-status-progress",
      resolved: "admin-status-resolved",
      closed: "admin-status-closed",
    };

    return statusClasses[normalizedStatus] || "admin-status-default";
  };

  const getPriorityClass = (priority) => {
    const normalizedPriority = priority?.toLowerCase();

    const priorityClasses = {
      critical: "admin-priority-critical",
      high: "admin-priority-high",
      medium: "admin-priority-medium",
      low: "admin-priority-low",
    };

    return priorityClasses[normalizedPriority] || "admin-priority-default";
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const renderSLASection = (title, slaData) => {
    const percentage = Number(slaData.compliancePercentage) || 0;

    return (
      <div className="admin-sla-card">
        <div className="admin-sla-card-header">
          <div>
            <h3>{title}</h3>
            <p>SLA compliance overview</p>
          </div>

          <ShieldCheck size={21} />
        </div>

        <div className="admin-sla-percentage">
          <strong>{percentage}%</strong>
          <span>Compliance</span>
        </div>

        <div className="admin-sla-progress">
          <div
            className="admin-sla-progress-fill"
            style={{
              width: `${Math.min(Math.max(percentage, 0), 100)}%`,
            }}
          />
        </div>

        <div className="admin-sla-stats">
          <div>
            <span className="admin-sla-dot met" />
            <span>Met</span>
            <strong>{slaData.met ?? 0}</strong>
          </div>

          <div>
            <span className="admin-sla-dot breached" />
            <span>Breached</span>
            <strong>{slaData.breached ?? 0}</strong>
          </div>

          <div>
            <span className="admin-sla-dot pending" />
            <span>Pending</span>
            <strong>{slaData.pending ?? 0}</strong>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="admin-dashboard-loading">
        <span className="admin-spinner" />
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="admin-dashboard-error">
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
    <div className="admin-dashboard">
      {/* Welcome section */}
      <div className="admin-welcome-section">
        <div>
          <span className="admin-welcome-label">
            ADMIN WORKSPACE
          </span>

          <h1>
            {analyticsOnly
              ? "Analytics"
              : `Welcome back, ${user?.fullName?.split(" ")[0] || "Admin"}!`}
          </h1>

          <p>
            {analyticsOnly
              ? "Analyze support operations, ticket distribution and technician performance."
              : "Monitor support operations, ticket activity and technician performance from one place."}
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={fetchDashboard}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {analyticsOnly ? "Refresh Analytics" : "Refresh Dashboard"}
        </button>
      </div>

      {/* Summary cards */}
      <section className="admin-stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="admin-stat-card" key={card.key}>
              <div className={`admin-stat-icon ${card.color}`}>
                <Icon size={22} />
              </div>

              <div className="admin-stat-details">
                <p>{card.label}</p>
                <h2>{summary[card.key] ?? 0}</h2>
              </div>
            </div>
          );
        })}
      </section>

      {/* Charts */}
      <section className="admin-charts-grid">
        <div className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Tickets by Priority</h2>
              <p>Distribution of tickets across priority levels</p>
            </div>
            <Activity size={20} />
          </div>

          {priorityData.length === 0 ? (
            <div className="admin-chart-empty">
              No priority data available.
            </div>
          ) : (
            <div className="admin-chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={priorityData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    outerRadius={95}
                    innerRadius={55}
                    paddingAngle={3}
                  >
                    {priorityData.map((item) => (
                      <Cell
                        key={item.priority}
                        fill={
                          PRIORITY_COLORS[item.priority] || "#94a3b8"
                        }
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend verticalAlign="bottom" height={30} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="admin-panel">
          <div className="admin-panel-header">
            <div>
              <h2>Technician Workload</h2>
              <p>Active ticket distribution by technician</p>
            </div>
            <Users size={20} />
          </div>

          {workloadData.length === 0 ? (
            <div className="admin-chart-empty">
              No technician workload available.
            </div>
          ) : (
            <div className="admin-chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={workloadData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={55}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="pending"
                    name="Pending"
                    stackId="tickets"
                    fill="#8b5cf6"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="inProgress"
                    name="In Progress"
                    stackId="tickets"
                    fill="#2563eb"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* SLA compliance */}
      <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h2>SLA Compliance</h2>
            <p>
              Response and resolution performance across{" "}
              {slaCompliance.totalTickets ?? 0} tickets with SLA records
            </p>
          </div>
          <Clock size={20} />
        </div>

        <div className="admin-sla-grid">
          {renderSLASection("Response SLA", responseSLA)}
          {renderSLASection("Resolution SLA", resolutionSLA)}
        </div>
      </section>

      {/* Recent ticket activity */}
      {!analyticsOnly && <section className="admin-panel">
        <div className="admin-panel-header">
          <div>
            <h2>Recent Ticket Activity</h2>
            <p>Latest ticket updates across the support system</p>
          </div>
          <Ticket size={20} />
        </div>

        {recentTickets.length === 0 ? (
          <div className="admin-empty-state">
            <Ticket size={30} />
            <p>No ticket activity available yet.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Title</th>
                  <th>Created By</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Last Updated</th>
                </tr>
              </thead>

              <tbody>
                {recentTickets.map((ticket, index) => (
                  <tr key={ticket._id || index}>
                    <td className="admin-ticket-number">
                      {ticket.ticketNumber || "—"}
                    </td>

                    <td className="admin-ticket-title">
                      {ticket.title || "Untitled ticket"}
                    </td>

                    <td>{ticket.createdBy?.fullName || "—"}</td>

                    <td>{ticket.assignedTo?.fullName || "Unassigned"}</td>

                    <td>
                      <span
                        className={`admin-badge ${getPriorityClass(
                          ticket.priority
                        )}`}
                      >
                        {ticket.priority || "—"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-badge ${getStatusClass(
                          ticket.status
                        )}`}
                      >
                        {ticket.status?.replace(/_/g, " ") || "—"}
                      </span>
                    </td>

                    <td>{formatDate(ticket.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>}
    </div>
  );
}

export default AdminDashboard;