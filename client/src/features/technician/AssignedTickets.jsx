
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Ticket,
  Filter,
  Clock,
  AlertCircle,
  Eye,
} from "lucide-react";

import ticketService from "../../services/ticketService";
import { useToast } from "../../context/ToastContext";

import "./assigned-tickets.css";

function AssignedTickets() {
  const navigate = useNavigate();
  const { error } = useToast();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await ticketService.getAssignedTickets();

      setTickets(response?.data?.tickets || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to load assigned tickets.";

      setLoadError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    // Initial page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !search ||
        ticket.ticketNumber?.toLowerCase().includes(search) ||
        ticket.title?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" || ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || ticket.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, searchTerm, statusFilter, priorityFilter]);

  const formatStatus = (status) => {
    if (!status) return "Unknown";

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

  const getPriorityClass = (priority) => {
    const classes = {
      critical: "technician-priority-critical",
      high: "technician-priority-high",
      medium: "technician-priority-medium",
      low: "technician-priority-low",
    };

    return classes[priority] || "technician-priority-default";
  };

  const getStatusClass = (status) => {
    const classes = {
      assigned: "technician-status-assigned",
      in_progress: "technician-status-progress",
      resolved: "technician-status-resolved",
    };

    return classes[status] || "technician-status-default";
  };

  const isOverdue = (ticket) => {
    return (
      ticket.slaStatus === "overdue" ||
      ticket.isOverdue === true
    );
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setPriorityFilter("all");
  };

  if (loading) {
    return (
      <div className="assigned-tickets-loading">
        <span className="assigned-tickets-spinner" />
        <p>Loading assigned tickets...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="assigned-tickets-error">
        <AlertCircle size={32} />
        <h3>Unable to load assigned tickets</h3>
        <p>{loadError}</p>

        <button type="button" onClick={fetchTickets}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="assigned-tickets-page">
      {/* Heading */}
      <div className="assigned-tickets-heading">
        <div>
          <span className="assigned-tickets-eyebrow">
            TECHNICIAN WORKSPACE
          </span>

          <h1>Assigned Tickets</h1>

          <p>
            View and manage support tickets assigned to you.
          </p>
        </div>

        <button
          type="button"
          className="assigned-tickets-refresh"
          onClick={fetchTickets}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="assigned-tickets-summary">
        <div>
          <Ticket size={21} />
          <span>Total Assigned</span>
          <strong>{tickets.length}</strong>
        </div>

        <div>
          <Clock size={21} />
          <span>Showing Results</span>
          <strong>{filteredTickets.length}</strong>
        </div>
      </div>

      {/* Search and filters */}
      <section className="assigned-tickets-filter-panel">
        <div className="assigned-tickets-filter-header">
          <div>
            <Filter size={17} />
            <h2>Search and Filters</h2>
          </div>

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        <div className="assigned-tickets-filter-controls">
          <div className="assigned-tickets-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search ticket number or title..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </section>

      {/* Ticket list */}
      <section className="assigned-tickets-table-panel">
        <div className="assigned-tickets-table-heading">
          <div>
            <h2>Ticket List</h2>
            <p>
              Showing {filteredTickets.length} of {tickets.length} tickets
            </p>
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="assigned-tickets-empty">
            <Ticket size={35} />
            <h3>No assigned tickets found</h3>
            <p>
              There are no tickets matching your search or filter criteria.
            </p>
          </div>
        ) : (
          <div className="assigned-tickets-table-wrapper">
            <table className="assigned-tickets-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Title</th>
                  <th>Employee</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>SLA</th>
                  <th>Created Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td>
  <button
    type="button"
    className="assigned-tickets-number assigned-tickets-link"
    onClick={() =>
      navigate(`/technician/tickets/${ticket._id}`)
    }
  >
    {ticket.ticketNumber || "—"}
  </button>
</td>

                    <td className="assigned-tickets-title">
                      {ticket.title || "Untitled ticket"}
                    </td>

                    <td>{ticket.createdBy?.fullName || "—"}</td>

                    <td>{ticket.category?.name || "—"}</td>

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

                    <td>
                      {isOverdue(ticket) ? (
                        <span className="assigned-tickets-overdue">
                          <AlertCircle size={13} />
                          Overdue
                        </span>
                      ) : (
                        <span className="assigned-tickets-on-track">
                          On Track
                        </span>
                      )}
                    </td>

                    <td>{formatDate(ticket.createdAt)}</td>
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

export default AssignedTickets;
