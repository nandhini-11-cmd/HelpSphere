
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  Filter,
  Ticket,
  Eye,
  RefreshCw,
  AlertCircle,
  Plus,
  X,
  RotateCcw,
} from "lucide-react";

import ticketService from "../../services/ticketService";
import { useToast } from "../../context/ToastContext";
import ReopenTicketModal from "../../components/common/ReopenTicketModal";

import "./employee.css";

function MyTickets() {
  const { success, error } = useToast();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [reopenTicket, setReopenTicket] = useState(null);
  const [reopenLoading, setReopenLoading] = useState(false);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await ticketService.getMyTickets();

      setTickets(response?.data?.tickets || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to load your tickets. Please try again.";

      setLoadError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Normalize status values for filtering and styling.
  const normalizeValue = (value) =>
    String(value || "").toLowerCase().replace(/[\s_-]/g, "");

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !search ||
        String(ticket.ticketNumber || "")
          .toLowerCase()
          .includes(search) ||
        String(ticket.title || "")
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        normalizeValue(ticket.status) === normalizeValue(statusFilter);

      const matchesPriority =
        priorityFilter === "all" ||
        normalizeValue(ticket.priority) === normalizeValue(priorityFilter);

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, searchTerm, statusFilter, priorityFilter]);

  const getStatusClass = (status) => {
    const classes = {
      open: "status-open",
      assigned: "status-assigned",
      inprogress: "status-in-progress",
      resolved: "status-resolved",
      closed: "status-closed",
      reopened: "status-reopened",
    };

    return classes[normalizeValue(status)] || "status-default";
  };

  const getPriorityClass = (priority) => {
    const classes = {
      critical: "priority-critical",
      high: "priority-high",
      medium: "priority-medium",
      low: "priority-low",
    };

    return classes[normalizeValue(priority)] || "priority-default";
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setPriorityFilter("all");
  };

  const handleReopenTicket = async (reason) => {
    if (!reopenTicket) return;

    try {
      setReopenLoading(true);

      const response = await ticketService.reopenTicket(
        reopenTicket._id,
        reason
      );

      const reopenedTicket = response?.data?.ticket;

      if (reopenedTicket) {
        setTickets((currentTickets) =>
          currentTickets.map((ticket) =>
            ticket._id === reopenedTicket._id
              ? {
                  ...ticket,
                  status: reopenedTicket.status,
                  reopenedAt: reopenedTicket.reopenedAt,
                  closedAt: null,
                  resolutionNotes: null,
                }
              : ticket
          )
        );
      }

      setReopenTicket(null);
      success("Ticket reopened successfully.");

      await fetchTickets();
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to reopen ticket."
      );
    } finally {
      setReopenLoading(false);
    }
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    statusFilter !== "all" ||
    priorityFilter !== "all";

  if (loading) {
    return (
      <div className="employee-dashboard-loading">
        <span className="employee-spinner" />
        <p>Loading your tickets...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="employee-dashboard-error">
        <AlertCircle size={32} />
        <h3>Unable to load tickets</h3>
        <p>{loadError}</p>

        <button type="button" onClick={fetchTickets}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="employee-dashboard">
      {/* Page heading */}
      <div className="employee-welcome-section">
        <div>
          <span className="employee-welcome-label">
            EMPLOYEE WORKSPACE
          </span>

          <h1>My Tickets</h1>

          <p>
            Track and manage all your submitted support requests.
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

      {/* Ticket count */}
      <div className="my-tickets-summary">
        <div className="my-tickets-summary-icon">
          <Ticket size={23} />
        </div>

        <div>
          <p>Total Tickets</p>
          <h2>{tickets.length}</h2>
        </div>
      </div>

      {/* Search and filters */}
      <section className="employee-section">
        <div className="my-tickets-toolbar">
          <div className="my-tickets-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search ticket number or subject..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="my-tickets-filters">
            <div className="my-tickets-filter-control">
              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="assigned">Assigned</option>
                <option value="inProgress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
                <option value="reopened">Reopened</option>
              </select>
            </div>

            <div className="my-tickets-filter-control">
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

            {hasActiveFilters && (
              <button
                type="button"
                className="my-tickets-clear-button"
                onClick={clearFilters}
              >
                <X size={15} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Results information */}
        <div className="my-tickets-results">
          Showing <strong>{filteredTickets.length}</strong> of{" "}
          <strong>{tickets.length}</strong> tickets
        </div>

        {/* Tickets table */}
        {filteredTickets.length > 0 ? (
          <div className="employee-table-wrapper">
            <table className="employee-table my-tickets-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td className="employee-ticket-number">
                      {ticket.ticketNumber || "—"}
                    </td>

                    <td className="employee-ticket-subject">
                      {ticket.title || "Untitled ticket"}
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

                    <td>
                      <div className="my-tickets-actions">
                        <Link
                          to={`/employee/tickets/${ticket._id}`}
                          className="my-tickets-view-button"
                          aria-label={`View ticket ${ticket.ticketNumber || ""}`}
                        >
                          <Eye size={16} />
                          View
                        </Link>

                        {ticket.status === "closed" && (
                          <button
                            type="button"
                            className="my-tickets-reopen-button"
                            onClick={() => setReopenTicket(ticket)}
                          >
                            <RotateCcw size={15} />
                            Reopen
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="employee-empty-state my-tickets-empty">
            <Ticket size={34} />

            <h3>
              {hasActiveFilters
                ? "No matching tickets found"
                : "No tickets yet"}
            </h3>

            <p>
              {hasActiveFilters
                ? "Try changing your search or filter criteria."
                : "You haven't submitted any support requests yet."}
            </p>

            {hasActiveFilters ? (
              <button
                type="button"
                className="my-tickets-reset-button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            ) : (
              <Link
                to="/employee/tickets/create"
                className="employee-primary-button"
              >
                <Plus size={17} />
                Create Your First Ticket
              </Link>
            )}
          </div>
        )}
      </section>

      <ReopenTicketModal
        ticket={reopenTicket}
        open={Boolean(reopenTicket)}
        loading={reopenLoading}
        onClose={() => setReopenTicket(null)}
        onConfirm={handleReopenTicket}
      />
    </div>
  );
}

export default MyTickets;
