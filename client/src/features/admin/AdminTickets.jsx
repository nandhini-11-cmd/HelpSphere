
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  UserPlus,
  RefreshCw,
  Ticket,
  X,
  AlertCircle,
  Filter,
  CalendarDays,
  User,
  Tag,
  Clock,
  RotateCcw,
} from "lucide-react";

import ticketService from "../../services/ticketService";
import adminService from "../../services/adminService";
import categoryService from "../../services/categoryService";
import { useToast } from "../../context/ToastContext";
import ReopenTicketModal from "../../components/common/ReopenTicketModal";

import "./admin-tickets.css";

function AdminTickets({ assignmentOnly = false }) {
  const { success, error } = useToast();

  const [tickets, setTickets] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [assignmentTicket, setAssignmentTicket] = useState(null);
  const [selectedTechnicianId, setSelectedTechnicianId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [reopenTicket, setReopenTicket] = useState(null);
  const [reopening, setReopening] = useState(false);

  const fetchPageData = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const [ticketResponse, userResponse, categoryResponse] =
        await Promise.all([
          ticketService.getAllTickets(),
          adminService.getAllUsers(),
          categoryService.getCategories(),
        ]);

      setTickets(ticketResponse?.data?.tickets || []);

      setTechnicians(
        (userResponse?.data?.users || []).filter(
          (user) =>
            user.role === "technician" && user.status === "active"
        )
      );

      setCategories(categoryResponse?.data?.categories || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to load ticket management information.";

      setLoadError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPageData();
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

      const matchesAssignmentMode =
        !assignmentOnly ||
        ["open", "assigned", "in_progress"].includes(ticket.status);

      const matchesPriority =
        priorityFilter === "all" ||
        ticket.priority === priorityFilter;

      const categoryId =
        ticket.category?._id || ticket.category;

      const matchesCategory =
        categoryFilter === "all" ||
        categoryId?.toString() === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesAssignmentMode &&
        matchesPriority &&
        matchesCategory
      );
    });
  }, [
    tickets,
    searchTerm,
    statusFilter,
    priorityFilter,
    categoryFilter,
    assignmentOnly,
  ]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const getStatusClass = (status) => {
    const classes = {
      open: "admin-ticket-status-open",
      assigned: "admin-ticket-status-assigned",
      in_progress: "admin-ticket-status-progress",
      resolved: "admin-ticket-status-resolved",
      closed: "admin-ticket-status-closed",
    };

    return classes[status] || "admin-ticket-status-default";
  };

  const getPriorityClass = (priority) => {
    const classes = {
      critical: "admin-ticket-priority-critical",
      high: "admin-ticket-priority-high",
      medium: "admin-ticket-priority-medium",
      low: "admin-ticket-priority-low",
    };

    return classes[priority] || "admin-ticket-priority-default";
  };

  const handleViewTicket = async (ticketId) => {
    try {
      setDetailsLoading(true);
      setSelectedTicket(null);

      const response = await ticketService.getTicketById(ticketId);

      setSelectedTicket(response?.data?.ticket || null);
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to retrieve ticket details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const openAssignmentModal = (ticket) => {
    setAssignmentTicket(ticket);
    setSelectedTechnicianId(ticket.assignedTo?._id || "");
  };

  const handleAssignTechnician = async (event) => {
    event.preventDefault();

    if (!assignmentTicket || !selectedTechnicianId) {
      error("Please select a technician.");
      return;
    }

    try {
      setAssigning(true);

      const isReassignment = Boolean(assignmentTicket.assignedTo);

      await ticketService.assignTicket(
        assignmentTicket._id,
        selectedTechnicianId
      );

      success(
        isReassignment
          ? "Technician reassigned successfully."
          : "Technician assigned successfully."
      );

      setAssignmentTicket(null);
      setSelectedTechnicianId("");

      await fetchPageData();

      // Refresh the details popup if it is open for this ticket.
      if (selectedTicket?._id === assignmentTicket._id) {
        const response = await ticketService.getTicketById(
          assignmentTicket._id
        );

        setSelectedTicket(response?.data?.ticket || null);
      }
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to assign technician."
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleReopenTicket = async (reason) => {
    if (!reopenTicket) return;

    const ticketId = reopenTicket._id;

    try {
      setReopening(true);

      const response = await ticketService.reopenTicket(
        ticketId,
        reason
      );

      const reopenedTicket = response?.data?.ticket;

      if (reopenedTicket) {
        setTickets((currentTickets) =>
          currentTickets.map((ticket) =>
            ticket._id === ticketId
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

        setSelectedTicket((currentTicket) =>
          currentTicket?._id === ticketId
            ? {
                ...currentTicket,
                status: reopenedTicket.status,
                reopenedAt: reopenedTicket.reopenedAt,
                closedAt: null,
                resolutionNotes: null,
              }
            : currentTicket
        );
      }

      setReopenTicket(null);
      success("Ticket reopened successfully.");

      await fetchPageData();

      if (selectedTicket?._id === ticketId) {
        const detailsResponse =
          await ticketService.getTicketById(ticketId);

        setSelectedTicket(
          detailsResponse?.data?.ticket || null
        );
      }
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to reopen ticket."
      );
    } finally {
      setReopening(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setCategoryFilter("all");
  };

  if (loading) {
    return (
      <div className="admin-tickets-loading">
        <span className="admin-tickets-spinner" />
        <p>Loading all tickets...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="admin-tickets-error">
        <AlertCircle size={32} />
        <h3>Unable to load tickets</h3>
        <p>{loadError}</p>

        <button type="button" onClick={fetchPageData}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="admin-tickets-page">
      {/* Page heading */}
      <div className="admin-tickets-heading">
        <div>
          <span className="admin-tickets-eyebrow">
            ADMIN WORKSPACE
          </span>
          <h1>
            {assignmentOnly ? "Ticket Assignments" : "All Tickets"}
          </h1>
          <p>
            {assignmentOnly
              ? "Review unassigned and active tickets and manage technician assignments."
              : "View, monitor and manage support tickets across the system."}
          </p>
        </div>

        <button
          type="button"
          className="admin-tickets-refresh"
          onClick={fetchPageData}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="admin-tickets-summary">
        <div>
          <Ticket size={21} />
          <span>Total Tickets</span>
          <strong>{tickets.length}</strong>
        </div>

        <div>
          <Clock size={21} />
          <span>Showing Results</span>
          <strong>{filteredTickets.length}</strong>
        </div>
      </div>

      {/* Filters */}
      <section className="admin-tickets-filter-panel">
        <div className="admin-tickets-filter-header">
          <div>
            <Filter size={17} />
            <h2>Search and Filters</h2>
          </div>

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        <div className="admin-tickets-filter-controls">
          <div className="admin-tickets-search">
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
            <option value="open">Open</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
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

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Tickets table */}
      <section className="admin-tickets-table-panel">
        <div className="admin-tickets-table-heading">
          <div>
            <h2>Ticket List</h2>
            <p>
              Showing {filteredTickets.length} of {tickets.length} tickets
            </p>
          </div>
        </div>

        {filteredTickets.length === 0 ? (
          <div className="admin-tickets-empty">
            <Ticket size={34} />
            <h3>No tickets found</h3>
            <p>Try changing your search or filter criteria.</p>
          </div>
        ) : (
          <div className="admin-tickets-table-wrapper">
            <table className="admin-tickets-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Title</th>
                  <th>Employee</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Technician</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td className="admin-tickets-number">
                      {ticket.ticketNumber || "—"}
                    </td>

                    <td className="admin-tickets-title">
                      {ticket.title || "Untitled ticket"}
                    </td>

                    <td>{ticket.createdBy?.fullName || "—"}</td>

                    <td>{ticket.category?.name || "—"}</td>

                    <td>
                      <span
                        className={`admin-ticket-badge ${getPriorityClass(
                          ticket.priority
                        )}`}
                      >
                        {ticket.priority || "—"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-ticket-badge ${getStatusClass(
                          ticket.status
                        )}`}
                      >
                        {formatStatus(ticket.status)}
                      </span>
                    </td>

                    <td>
                      {ticket.assignedTo?.fullName || (
                        <span className="admin-tickets-unassigned">
                          Unassigned
                        </span>
                      )}
                    </td>

                    <td>{formatDate(ticket.createdAt)}</td>

                    <td>
                      <div className="admin-tickets-actions">
                        <button
                          type="button"
                          className="admin-ticket-action-view"
                          title="View ticket details"
                          onClick={() => handleViewTicket(ticket._id)}
                        >
                          <Eye size={16} />
                        </button>

                        {ticket.status !== "closed" && (
                          <button
                            type="button"
                            className="admin-ticket-action-assign"
                            title={
                              ticket.assignedTo
                                ? "Reassign technician"
                                : "Assign technician"
                            }
                            onClick={() => openAssignmentModal(ticket)}
                          >
                            <UserPlus size={16} />
                          </button>
                        )}

                        {ticket.status === "closed" && (
                          <button
                            type="button"
                            className="admin-ticket-action-reopen"
                            title="Reopen ticket"
                            onClick={() => setReopenTicket(ticket)}
                          >
                            <RotateCcw size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Ticket details modal */}
      {(detailsLoading || selectedTicket) && (
        <div
          className="admin-ticket-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedTicket(null);
            }
          }}
        >
          <div className="admin-ticket-modal">
            <div className="admin-ticket-modal-header">
              <div>
                <span>Ticket Details</span>
                <h2>
                  {selectedTicket?.ticketNumber || "Loading ticket..."}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                aria-label="Close ticket details"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="admin-ticket-modal-loading">
                <span className="admin-tickets-spinner" />
                <p>Loading ticket details...</p>
              </div>
            ) : (
              <div className="admin-ticket-modal-body">
                <div className="admin-ticket-detail-title">
                  <h3>{selectedTicket?.title}</h3>

                  <span
                    className={`admin-ticket-badge ${getStatusClass(
                      selectedTicket?.status
                    )}`}
                  >
                    {formatStatus(selectedTicket?.status)}
                  </span>
                </div>

                <p className="admin-ticket-description">
                  {selectedTicket?.description || "No description available."}
                </p>

                <div className="admin-ticket-detail-grid">
                  <div>
                    <Tag size={17} />
                    <span>Category</span>
                    <strong>
                      {selectedTicket?.category?.name || "—"}
                    </strong>
                  </div>

                  <div>
                    <AlertCircle size={17} />
                    <span>Priority</span>
                    <strong>
                      {selectedTicket?.priority || "—"}
                    </strong>
                  </div>

                  <div>
                    <User size={17} />
                    <span>Created By</span>
                    <strong>
                      {selectedTicket?.createdBy?.fullName || "—"}
                    </strong>
                  </div>

                  <div>
                    <UserPlus size={17} />
                    <span>Assigned Technician</span>
                    <strong>
                      {selectedTicket?.assignedTo?.fullName ||
                        "Not assigned"}
                    </strong>
                  </div>

                  <div>
                    <CalendarDays size={17} />
                    <span>Created Date</span>
                    <strong>
                      {formatDate(selectedTicket?.createdAt)}
                    </strong>
                  </div>

                  <div>
                    <Clock size={17} />
                    <span>Last Updated</span>
                    <strong>
                      {formatDate(selectedTicket?.updatedAt)}
                    </strong>
                  </div>
                </div>

                {selectedTicket?.resolutionNotes && (
                  <div className="admin-ticket-resolution">
                    <h4>Resolution Notes</h4>
                    <p>{selectedTicket.resolutionNotes}</p>
                  </div>
                )}

                {selectedTicket?.statusHistory?.length > 0 && (
                  <div className="admin-ticket-status-history">
                    <h4>Ticket Activity</h4>

                    <div>
                      {[...selectedTicket.statusHistory]
                        .reverse()
                        .map((history, index) => (
                          <div
                            key={`${history._id || history.status}-${index}`}
                          >
                            <strong>{formatStatus(history.status)}</strong>
                            <p>{history.note || "Ticket status updated"}</p>
                            <small>
                              {history.changedBy?.fullName || "System"}
                              {" · "}
                              {formatDate(history.changedAt)}
                            </small>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                <div className="admin-ticket-detail-footer">
                  <button
                    type="button"
                    className="admin-ticket-modal-secondary"
                    onClick={() => setSelectedTicket(null)}
                  >
                    Close
                  </button>

                  {selectedTicket?.status !== "closed" && (
                    <button
                      type="button"
                      className="admin-ticket-modal-primary"
                      onClick={() => {
                        openAssignmentModal(selectedTicket);
                        setSelectedTicket(null);
                      }}
                    >
                      <UserPlus size={16} />
                      {selectedTicket?.assignedTo
                        ? "Reassign Technician"
                        : "Assign Technician"}
                    </button>
                  )}

                  {selectedTicket?.status === "closed" && (
                    <button
                      type="button"
                      className="admin-ticket-modal-primary"
                      onClick={() =>
                        setReopenTicket(selectedTicket)
                      }
                    >
                      <RotateCcw size={16} />
                      Reopen Ticket
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ReopenTicketModal
        ticket={reopenTicket}
        open={Boolean(reopenTicket)}
        loading={reopening}
        onClose={() => setReopenTicket(null)}
        onConfirm={handleReopenTicket}
      />

      {/* Assignment modal */}
      {assignmentTicket && (
        <div
          className="admin-ticket-modal-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !assigning
            ) {
              setAssignmentTicket(null);
            }
          }}
        >
          <div className="admin-ticket-modal admin-assignment-modal">
            <div className="admin-ticket-modal-header">
              <div>
                <span>
                  {assignmentTicket.assignedTo
                    ? "REASSIGN TICKET"
                    : "ASSIGN TICKET"}
                </span>
                <h2>{assignmentTicket.ticketNumber}</h2>
              </div>

              <button
                type="button"
                disabled={assigning}
                onClick={() => setAssignmentTicket(null)}
                aria-label="Close assignment"
              >
                <X size={20} />
              </button>
            </div>

            <form
              className="admin-assignment-form"
              onSubmit={handleAssignTechnician}
            >
              <p>
                Select an active technician to{" "}
                {assignmentTicket.assignedTo ? "reassign" : "assign"} this
                ticket.
              </p>

              {assignmentTicket.assignedTo && (
                <div className="admin-current-technician">
                  <span>Currently assigned to</span>
                  <strong>
                    {assignmentTicket.assignedTo.fullName}
                  </strong>
                </div>
              )}

              <label htmlFor="admin-technician-select">
                Select Technician
              </label>

              <select
                id="admin-technician-select"
                value={selectedTechnicianId}
                onChange={(event) =>
                  setSelectedTechnicianId(event.target.value)
                }
                required
              >
                <option value="">Choose a technician</option>

                {technicians.map((technician) => (
                  <option
                    key={technician._id}
                    value={technician._id}
                  >
                    {technician.fullName} ({technician.employeeId})
                  </option>
                ))}
              </select>

              {technicians.length === 0 && (
                <p className="admin-no-technicians">
                  No active technicians are available. Create or activate a
                  technician account first.
                </p>
              )}

              <div className="admin-ticket-detail-footer">
                <button
                  type="button"
                  className="admin-ticket-modal-secondary"
                  disabled={assigning}
                  onClick={() => setAssignmentTicket(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-ticket-modal-primary"
                  disabled={
                    assigning ||
                    !selectedTechnicianId ||
                    technicians.length === 0
                  }
                >
                  {assigning ? (
                    "Saving..."
                  ) : (
                    <>
                      <UserPlus size={16} />
                      {assignmentTicket.assignedTo
                        ? "Reassign Ticket"
                        : "Assign Ticket"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminTickets;
