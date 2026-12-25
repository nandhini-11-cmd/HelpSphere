
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  Tag,
  Flag,
  MessageSquare,
  Send,
  Paperclip,
  FileText,
  ExternalLink,
  CheckCircle,
  RotateCcw,
  AlertCircle,
  RefreshCw,
  Ticket,
  LoaderCircle
} from "lucide-react";

import ticketService from "../../services/ticketService";
import commentService from "../../services/commentService";
import attachmentService from "../../services/attachmentService";
import ReopenTicketModal from "../../components/common/ReopenTicketModal";

import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

import "./ticket-details.css";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const formatStatus = (status) => {
  const labels = {
    open: "Open",
    assigned: "Assigned",
    in_progress: "In Progress",
    resolved: "Resolved",
    closed: "Closed"
  };

  return labels[status] || status?.replaceAll("_", " ");
};

const formatPriority = (priority) => {
  return priority
    ? priority.charAt(0).toUpperCase() + priority.slice(1)
    : "Medium";
};

const formatFileSize = (bytes) => {
  if (!bytes) return "0 KB";

  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

function TicketDetails() {
  const { ticketId } = useParams();

  const { user } = useAuth();
  const { success, error, warning } = useToast();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [attachments, setAttachments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [commentMessage, setCommentMessage] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);
  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const [reopenLoading, setReopenLoading] = useState(false);

  const loadTicketDetails = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const [
        ticketResponse,
        commentResponse,
        attachmentResponse
      ] = await Promise.all([
        ticketService.getTicketById(ticketId),
        commentService.getTicketComments(ticketId),
        attachmentService.getTicketAttachments(ticketId)
      ]);

      setTicket(ticketResponse?.data?.ticket || null);

      setComments(
        Array.isArray(commentResponse?.data)
          ? commentResponse.data
          : []
      );

      setAttachments(
        Array.isArray(attachmentResponse?.data)
          ? attachmentResponse.data
          : []
      );
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to load ticket details.";

      setPageError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  }, [ticketId, error]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTicketDetails();
  }, [loadTicketDetails]);

  const handleAddComment = async (event) => {
    event.preventDefault();

    const message = commentMessage.trim();

    if (!message) {
      warning("Please enter a comment.");
      return;
    }

    try {
      setCommentSubmitting(true);

      await commentService.addComment(ticketId, {
        message,
        isInternal: false
      });

      setCommentMessage("");

      await loadTicketDetails();

      success("Comment added successfully.");
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to add comment. Please try again."
      );
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleCloseTicket = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to close this resolved ticket?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      await ticketService.closeTicket(
        ticketId,
        "Employee confirmed that the issue is resolved."
      );

      success("Ticket closed successfully.");

      await loadTicketDetails();
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to close ticket."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReopenTicket = async (reason) => {
    try {
      setReopenLoading(true);

      const response = await ticketService.reopenTicket(
        ticketId,
        reason
      );

      const reopenedTicket = response?.data?.ticket;

      if (reopenedTicket) {
        setTicket((currentTicket) => ({
          ...currentTicket,
          status: reopenedTicket.status,
          assignedTo: reopenedTicket.assignedTo
            ? currentTicket?.assignedTo
            : null,
          resolvedAt: null,
          resolutionNotes: null,
          closedAt: null,
          reopenedAt: reopenedTicket.reopenedAt,
          statusHistory:
            reopenedTicket.statusHistory ||
            currentTicket?.statusHistory,
        }));
      }

      setReopenModalOpen(false);
      success("Ticket reopened successfully.");

      await loadTicketDetails();
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to reopen ticket."
      );
    } finally {
      setReopenLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="ticket-details-loading">
        <LoaderCircle size={30} className="ticket-loading-spinner" />
        <p>Loading ticket details...</p>
      </div>
    );
  }

  if (pageError || !ticket) {
    return (
      <div className="ticket-details-error">
        <AlertCircle size={32} />
        <h2>Unable to load ticket</h2>
        <p>{pageError || "Ticket not found."}</p>

        <button
          type="button"
          onClick={loadTicketDetails}
          className="ticket-details-retry"
        >
          <RefreshCw size={16} />
          Try Again
        </button>

        <Link to="/employee/tickets">
          Back to My Tickets
        </Link>
      </div>
    );
  }

  const isEmployee = user?.role === "employee";

  const canClose =
    isEmployee && ticket.status === "resolved";

  const canReopen =
    isEmployee && ticket.status === "closed";

  return (
    <div className="ticket-details-page">

      {/* Page Header */}
      <div className="ticket-details-page-header">
        <div>
          <Link
            to="/employee/tickets"
            className="ticket-details-back-link"
          >
            <ArrowLeft size={16} />
            Back to My Tickets
          </Link>

          <span className="employee-welcome-label">
            EMPLOYEE WORKSPACE
          </span>

          <h1>Ticket Details</h1>

          <p>
            View your support request, updates and conversations.
          </p>
        </div>

        <button
          type="button"
          className="ticket-refresh-button"
          onClick={loadTicketDetails}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Ticket Overview */}
      <section className="ticket-overview-card">

        <div className="ticket-overview-top">
          <div>
            <span className="ticket-number-label">
              <Ticket size={15} />
              {ticket.ticketNumber}
            </span>

            <h2>{ticket.title}</h2>
          </div>

          <span
            className={`ticket-status-badge status-${ticket.status}`}
          >
            {formatStatus(ticket.status)}
          </span>
        </div>

        <p className="ticket-overview-description">
          {ticket.description}
        </p>

        <div className="ticket-overview-meta">
          <span className={`ticket-priority-badge priority-${ticket.priority}`}>
            <Flag size={14} />
            {formatPriority(ticket.priority)} Priority
          </span>

          <span>
            <CalendarDays size={15} />
            Created {formatDate(ticket.createdAt)}
          </span>
        </div>

        <div className="ticket-overview-actions">
          {canClose && (
            <button
              type="button"
              className="ticket-action-close"
              onClick={handleCloseTicket}
              disabled={actionLoading}
            >
              <CheckCircle size={16} />
              Close Ticket
            </button>
          )}

          {canReopen && (
            <button
              type="button"
              className="ticket-action-reopen"
              onClick={() => setReopenModalOpen(true)}
              disabled={actionLoading || reopenLoading}
            >
              <RotateCcw size={16} />
              Reopen Ticket
            </button>
          )}

          {actionLoading && (
            <span className="ticket-action-loading">
              Updating...
            </span>
          )}
        </div>
      </section>

      {/* Ticket Information */}
      <section className="ticket-details-card">
        <div className="ticket-section-heading">
          <h2>Ticket Information</h2>
        </div>

        <div className="ticket-info-grid">

          <div className="ticket-info-item">
            <span className="ticket-info-icon">
              <Tag size={18} />
            </span>
            <div>
              <small>Category</small>
              <strong>
                {ticket.category?.name || "Uncategorized"}
              </strong>
            </div>
          </div>

          <div className="ticket-info-item">
            <span className="ticket-info-icon">
              <UserRound size={18} />
            </span>
            <div>
              <small>Assigned Technician</small>
              <strong>
                {ticket.assignedTo?.fullName || "Not assigned yet"}
              </strong>
            </div>
          </div>

          <div className="ticket-info-item">
            <span className="ticket-info-icon">
              <CalendarDays size={18} />
            </span>
            <div>
              <small>Last Updated</small>
              <strong>{formatDate(ticket.updatedAt)}</strong>
            </div>
          </div>

          <div className="ticket-info-item">
            <span className="ticket-info-icon">
              <Clock size={18} />
            </span>
            <div>
              <small>Assigned Date</small>
              <strong>
                {formatDate(ticket.assignedAt)}
              </strong>
            </div>
          </div>

        </div>
      </section>

      {/* Attachments */}
      <section className="ticket-details-card">
        <div className="ticket-section-heading">
          <h2>
            <Paperclip size={19} />
            Attachments
          </h2>

          <span className="ticket-section-count">
            {attachments.length}
          </span>
        </div>

        {attachments.length === 0 ? (
          <div className="ticket-section-empty">
            <Paperclip size={24} />
            <p>No attachments available.</p>
          </div>
        ) : (
          <div className="ticket-attachments-list">
            {attachments.map((attachment) => {
              const isImage = attachment.fileType?.startsWith("image/");

              return (
                <div
                  className="ticket-attachment-item"
                  key={attachment._id}
                >
                  <div className="ticket-attachment-preview">
                    {isImage ? (
                      <a
                        href={attachment.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Preview ${attachment.fileName}`}
                      >
                        <img
                          src={attachment.fileUrl}
                          alt={attachment.fileName}
                        />
                      </a>
                    ) : (
                      <FileText size={25} />
                    )}
                  </div>

                  <div className="ticket-attachment-info">
                    <strong>{attachment.fileName}</strong>

                    <span>
                      {formatFileSize(attachment.fileSize)}
                      {" · "}
                      {attachment.uploadedBy?.fullName || "Unknown"}
                    </span>
                  </div>

                  <a
                    href={attachment.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ticket-attachment-open"
                    title="Open attachment"
                  >
                    <ExternalLink size={17} />
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Conversation */}
      <section className="ticket-details-card">
        <div className="ticket-section-heading">
          <h2>
            <MessageSquare size={19} />
            Conversation
          </h2>

          <span className="ticket-section-count">
            {comments.length}
          </span>
        </div>

        {comments.length === 0 ? (
          <div className="ticket-section-empty">
            <MessageSquare size={24} />
            <p>No comments yet. Start the conversation.</p>
          </div>
        ) : (
          <div className="ticket-comments-list">
            {comments.map((comment) => {
              const isOwnComment =
                comment.author?._id === user?.id ||
                comment.author?._id === user?._id;

              return (
                <div
                  className={`ticket-comment-item ${
                    isOwnComment ? "own-comment" : ""
                  }`}
                  key={comment._id}
                >
                  <div className="ticket-comment-avatar">
                    {comment.author?.fullName?.charAt(0)?.toUpperCase() || "U"}
                  </div>

                  <div className="ticket-comment-content">
                    <div className="ticket-comment-header">
                      <strong>
                        {comment.author?.fullName || "User"}
                      </strong>

                      <span>
                        {comment.author?.role || "User"}
                      </span>

                      <small>{formatDate(comment.createdAt)}</small>
                    </div>

                    <p>{comment.message}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {ticket.status !== "closed" && (
          <form
            className="ticket-comment-form"
            onSubmit={handleAddComment}
          >
            <textarea
              value={commentMessage}
              onChange={(event) => setCommentMessage(event.target.value)}
              placeholder="Write a message to the support team..."
              rows={3}
              maxLength={2000}
              disabled={commentSubmitting}
            />

            <div className="ticket-comment-form-footer">
              <small>{commentMessage.length}/2000</small>

              <button
                type="submit"
                disabled={
                  commentSubmitting ||
                  !commentMessage.trim()
                }
              >
                <Send size={16} />
                {commentSubmitting ? "Sending..." : "Send Comment"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Status History */}
      <section className="ticket-details-card">
        <div className="ticket-section-heading">
          <h2>
            <Clock size={19} />
            Ticket Activity
          </h2>
        </div>

        {ticket.statusHistory?.length ? (
          <div className="ticket-timeline">
            {[...ticket.statusHistory]
              .reverse()
              .map((history, index) => (
                <div
                  className="ticket-timeline-item"
                  key={`${history._id || history.status}-${index}`}
                >
                  <div className="ticket-timeline-marker" />

                  <div className="ticket-timeline-content">
                    <strong>{formatStatus(history.status)}</strong>

                    <p>
                      {history.note || "Ticket status updated"}
                    </p>

                    <small>
                      {history.changedBy?.fullName || "System"}
                      {" · "}
                      {formatDate(history.changedAt || history.createdAt)}
                    </small>
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <div className="ticket-section-empty">
            <Clock size={24} />
            <p>No activity history available.</p>
          </div>
        )}
      </section>

      <ReopenTicketModal
        ticket={ticket}
        open={reopenModalOpen}
        loading={reopenLoading}
        onClose={() => setReopenModalOpen(false)}
        onConfirm={handleReopenTicket}
      />

    </div>
  );
}

export default TicketDetails;
