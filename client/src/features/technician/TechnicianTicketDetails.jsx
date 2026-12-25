
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  Clock,
  User,
  CalendarDays,
  Tag,
  AlertCircle,
  CheckCircle,
  PlayCircle,
  MessageSquare,
  Paperclip,
  Send,
  FileText,
  Download,
  Upload,
  LockKeyhole,
  History,
  LoaderCircle,
} from "lucide-react";

import ticketService from "../../services/ticketService";
import commentService from "../../services/commentService";
import attachmentService from "../../services/attachmentService";

import { useToast } from "../../context/ToastContext";

import "./technician-ticket-details.css";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

function TechnicianTicketDetails() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const fileInputRef = useRef(null);

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [attachments, setAttachments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [commentMessage, setCommentMessage] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [resolutionNotes, setResolutionNotes] = useState("");
  const [showResolutionForm, setShowResolutionForm] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchTicketData = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setPageError("");

      const [ticketResponse, commentsResponse, attachmentsResponse] =
        await Promise.all([
          ticketService.getTicketById(ticketId),
          commentService.getTicketComments(ticketId),
          attachmentService.getTicketAttachments(ticketId),
        ]);

      setTicket(ticketResponse?.data?.ticket || null);
      setComments(
        Array.isArray(commentsResponse?.data)
          ? commentsResponse.data
          : []
      );
      setAttachments(
        Array.isArray(attachmentsResponse?.data)
          ? attachmentsResponse.data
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
      setRefreshing(false);
    }
  }, [ticketId, error]);

  useEffect(() => {
    fetchTicketData();
  }, [fetchTicketData]);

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

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const formatFileSize = (size) => {
    if (!size) return "0 KB";

    return size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(2)} MB`
      : `${(size / 1024).toFixed(1)} KB`;
  };

  const getPriorityClass = (priority) => {
    const classes = {
      critical: "technician-detail-priority-critical",
      high: "technician-detail-priority-high",
      medium: "technician-detail-priority-medium",
      low: "technician-detail-priority-low",
    };

    return classes[priority] || "technician-detail-default";
  };

  const getStatusClass = (status) => {
    const classes = {
      assigned: "technician-detail-status-assigned",
      in_progress: "technician-detail-status-progress",
      resolved: "technician-detail-status-resolved",
      closed: "technician-detail-status-closed",
    };

    return classes[status] || "technician-detail-default";
  };

  const handleStartProgress = async () => {
    try {
      setUpdatingStatus(true);

      await ticketService.updateTicketStatus(ticketId, {
        status: "in_progress",
      });

      success("Ticket moved to In Progress.");

      await fetchTicketData(true);
    } catch (err) {
      error(
        err.response?.data?.message ||
        "Unable to update ticket status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleResolveTicket = async (event) => {
    event.preventDefault();

    if (resolutionNotes.trim().length < 5) {
      error("Please enter resolution notes (at least 5 characters).");
      return;
    }

    try {
      setUpdatingStatus(true);

      await ticketService.updateTicketStatus(ticketId, {
        status: "resolved",
        resolutionNotes: resolutionNotes.trim(),
      });

      success("Ticket resolved successfully.");

      setResolutionNotes("");
      setShowResolutionForm(false);

      await fetchTicketData(true);
    } catch (err) {
      error(
        err.response?.data?.message ||
        "Unable to resolve this ticket."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();

    if (!commentMessage.trim()) {
      error("Please enter a comment.");
      return;
    }

    try {
      setSendingComment(true);

      await commentService.addComment(ticketId, {
        message: commentMessage.trim(),
        isInternal,
      });

      success(
        isInternal
          ? "Internal note added successfully."
          : "Comment added successfully."
      );

      setCommentMessage("");
      setIsInternal(false);

      const response = await commentService.getTicketComments(ticketId);

      setComments(
        Array.isArray(response?.data) ? response.data : []
      );
    } catch (err) {
      error(
        err.response?.data?.message ||
        "Unable to add your comment."
      );
    } finally {
      setSendingComment(false);
    }
  };

  const handleFileSelection = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      error("Unsupported file. Select an image, PDF, DOC, DOCX, XLS or XLSX file.");
      event.target.value = "";
      return;
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      error("File size must be greater than 0 and cannot exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleUploadAttachment = async () => {
    if (!selectedFile) {
      error("Please select a file first.");
      return;
    }

    try {
      setUploading(true);

      await attachmentService.uploadAttachment(
        ticketId,
        selectedFile
      );

      success("Attachment uploaded successfully.");

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      const response =
        await attachmentService.getTicketAttachments(ticketId);

      setAttachments(
        Array.isArray(response?.data) ? response.data : []
      );
    } catch (err) {
      error(
        err.response?.data?.message ||
        "Unable to upload attachment."
      );
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="technician-detail-loading">
        <LoaderCircle size={32} className="technician-detail-loader" />
        <p>Loading ticket details...</p>
      </div>
    );
  }

  if (pageError || !ticket) {
    return (
      <div className="technician-detail-error">
        <AlertCircle size={35} />
        <h3>Unable to open ticket</h3>
        <p>{pageError || "Ticket details could not be found."}</p>

        <button
          type="button"
          onClick={() => navigate("/technician/tickets")}
        >
          <ArrowLeft size={16} />
          Back to Assigned Tickets
        </button>
      </div>
    );
  }

  const isAssigned = ticket.status === "assigned";
  const isInProgress = ticket.status === "in_progress";
  const isResolved = ticket.status === "resolved";

  return (
    <div className="technician-ticket-detail-page">

      {/* Page heading */}
      <div className="technician-detail-heading">
        <button
          type="button"
          className="technician-detail-back"
          onClick={() => navigate("/technician/tickets")}
        >
          <ArrowLeft size={17} />
          Back to Tickets
        </button>

        <button
          type="button"
          className="technician-detail-refresh"
          onClick={() => fetchTicketData(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "technician-detail-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Ticket title */}
      <section className="technician-detail-title-card">
        <div className="technician-detail-title-content">
          <span className="technician-detail-ticket-number">
            {ticket.ticketNumber}
          </span>

          <h1>{ticket.title}</h1>

          <div className="technician-detail-badges">
            <span className={`technician-detail-badge ${getPriorityClass(ticket.priority)}`}>
              {ticket.priority}
            </span>

            <span className={`technician-detail-badge ${getStatusClass(ticket.status)}`}>
              {formatStatus(ticket.status)}
            </span>
          </div>
        </div>

        <div className="technician-detail-actions">
          {isAssigned && (
            <button
              type="button"
              className="technician-detail-start-button"
              onClick={handleStartProgress}
              disabled={updatingStatus}
            >
              <PlayCircle size={17} />
              {updatingStatus ? "Updating..." : "Start Progress"}
            </button>
          )}

          {isInProgress && (
            <button
              type="button"
              className="technician-detail-resolve-button"
              onClick={() => setShowResolutionForm((value) => !value)}
            >
              <CheckCircle size={17} />
              Resolve Ticket
            </button>
          )}

          {isResolved && (
            <span className="technician-detail-resolved-label">
              <CheckCircle size={16} />
              Ticket Resolved
            </span>
          )}
        </div>
      </section>

      {/* Resolution form */}
      {showResolutionForm && isInProgress && (
        <section className="technician-detail-resolution-card">
          <div className="technician-detail-section-heading">
            <CheckCircle size={19} />
            <h2>Resolve Ticket</h2>
          </div>

          <form onSubmit={handleResolveTicket}>
            <label htmlFor="resolutionNotes">
              Resolution Notes <span>*</span>
            </label>

            <textarea
              id="resolutionNotes"
              value={resolutionNotes}
              onChange={(event) => setResolutionNotes(event.target.value)}
              placeholder="Explain how the issue was resolved..."
              rows={4}
              minLength={5}
              maxLength={3000}
              required
            />

            <div className="technician-detail-form-actions">
              <button
                type="button"
                className="technician-detail-cancel-button"
                onClick={() => setShowResolutionForm(false)}
                disabled={updatingStatus}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="technician-detail-resolve-button"
                disabled={updatingStatus}
              >
                {updatingStatus ? "Resolving..." : "Confirm Resolution"}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="technician-detail-main-grid">

        {/* Main content */}
        <div className="technician-detail-main-column">

          {/* Description */}
          <section className="technician-detail-card">
            <div className="technician-detail-section-heading">
              <FileText size={19} />
              <h2>Ticket Description</h2>
            </div>

            <p className="technician-detail-description">
              {ticket.description || "No description provided."}
            </p>
          </section>

          {/* Comments */}
          <section className="technician-detail-card">
            <div className="technician-detail-section-heading">
              <MessageSquare size={19} />
              <h2>Comments and Internal Notes</h2>
              <span className="technician-detail-count">
                {comments.length}
              </span>
            </div>

            <div className="technician-detail-comments">
              {comments.length === 0 ? (
                <div className="technician-detail-empty">
                  <MessageSquare size={27} />
                  <p>No comments yet. Start the conversation.</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <div
                    key={comment._id}
                    className={`technician-detail-comment ${
                      comment.isInternal
                        ? "technician-detail-internal-comment"
                        : ""
                    }`}
                  >
                    <div className="technician-detail-comment-header">
                      <div>
                        <strong>
                          {comment.author?.fullName || "User"}
                        </strong>

                        <span>
                          {comment.author?.role || ""}
                        </span>
                      </div>

                      <time>{formatDate(comment.createdAt)}</time>
                    </div>

                    {comment.isInternal && (
                      <span className="technician-detail-internal-label">
                        <LockKeyhole size={12} />
                        Internal Note
                      </span>
                    )}

                    <p>{comment.message}</p>
                  </div>
                ))
              )}
            </div>

            <form
              className="technician-detail-comment-form"
              onSubmit={handleAddComment}
            >
              <label htmlFor="commentMessage">
                Add a comment or internal note
              </label>

              <textarea
                id="commentMessage"
                value={commentMessage}
                onChange={(event) => setCommentMessage(event.target.value)}
                placeholder="Write your message..."
                rows={3}
                maxLength={3000}
              />

              <div className="technician-detail-comment-options">
                <label className="technician-detail-checkbox">
                  <input
                    type="checkbox"
                    checked={isInternal}
                    onChange={(event) => setIsInternal(event.target.checked)}
                  />
                  <LockKeyhole size={14} />
                  Internal note (visible only to support team)
                </label>

                <button
                  type="submit"
                  className="technician-detail-send-button"
                  disabled={sendingComment || !commentMessage.trim()}
                >
                  <Send size={15} />
                  {sendingComment ? "Sending..." : "Send"}
                </button>
              </div>
            </form>
          </section>

          {/* Attachments */}
          <section className="technician-detail-card">
            <div className="technician-detail-section-heading">
              <Paperclip size={19} />
              <h2>Attachments</h2>
              <span className="technician-detail-count">
                {attachments.length}
              </span>
            </div>

            {attachments.length === 0 ? (
              <div className="technician-detail-empty">
                <Paperclip size={27} />
                <p>No attachments uploaded yet.</p>
              </div>
            ) : (
              <div className="technician-detail-attachments">
                {attachments.map((attachment) => (
                  <div
                    className="technician-detail-attachment"
                    key={attachment._id}
                  >
                    <div className="technician-detail-file-icon">
                      <FileText size={20} />
                    </div>

                    <div className="technician-detail-file-info">
                      <strong>{attachment.fileName}</strong>
                      <span>
                        {formatFileSize(attachment.fileSize)} · Uploaded by{" "}
                        {attachment.uploadedBy?.fullName || "User"}
                      </span>
                    </div>

                    <a
                      href={attachment.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${attachment.fileName}`}
                      className="technician-detail-download"
                    >
                      <Download size={17} />
                    </a>
                  </div>
                ))}
              </div>
            )}

            <div className="technician-detail-upload">
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls,.xlsx"
                onChange={handleFileSelection}
              />

              {selectedFile && (
                <div className="technician-detail-selected-file">
                  <FileText size={16} />
                  <span>{selectedFile.name}</span>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}

              <button
                type="button"
                className="technician-detail-upload-button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <Paperclip size={16} />
                Choose File
              </button>

              <button
                type="button"
                className="technician-detail-upload-submit"
                onClick={handleUploadAttachment}
                disabled={!selectedFile || uploading}
              >
                <Upload size={16} />
                {uploading ? "Uploading..." : "Upload"}
              </button>

              <small>Allowed files: JPG, PNG, PDF, DOC, DOCX, XLS, XLSX. Maximum 5 MB.</small>
            </div>
          </section>
        </div>

        {/* Sidebar information */}
        <aside className="technician-detail-side-column">

          {/* Ticket information */}
          <section className="technician-detail-card">
            <div className="technician-detail-section-heading">
              <Tag size={19} />
              <h2>Ticket Information</h2>
            </div>

            <div className="technician-detail-info-list">
              <div>
                <span>Ticket Number</span>
                <strong>{ticket.ticketNumber}</strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{ticket.category?.name || "—"}</strong>
              </div>

              <div>
                <span>Priority</span>
                <strong className="technician-detail-capitalize">
                  {ticket.priority || "—"}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{formatStatus(ticket.status)}</strong>
              </div>

              <div>
                <span>Created Date</span>
                <strong>{formatDate(ticket.createdAt)}</strong>
              </div>

              <div>
                <span>Assigned Date</span>
                <strong>{formatDate(ticket.assignedAt)}</strong>
              </div>
            </div>
          </section>

          {/* Employee information */}
          <section className="technician-detail-card">
            <div className="technician-detail-section-heading">
              <User size={19} />
              <h2>Reported By</h2>
            </div>

            <div className="technician-detail-person">
              <div className="technician-detail-person-avatar">
                {ticket.createdBy?.fullName?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div>
                <strong>{ticket.createdBy?.fullName || "—"}</strong>
                <span>Employee</span>
              </div>
            </div>

            <div className="technician-detail-info-list">
              <div>
                <span>Email</span>
                <strong>{ticket.createdBy?.email || "—"}</strong>
              </div>

              <div>
                <span>Employee ID</span>
                <strong>{ticket.createdBy?.employeeId || "—"}</strong>
              </div>
            </div>
          </section>

          {/* Assignment information */}
          <section className="technician-detail-card">
            <div className="technician-detail-section-heading">
              <User size={19} />
              <h2>Assignment</h2>
            </div>

            <div className="technician-detail-info-list">
              <div>
                <span>Assigned Technician</span>
                <strong>{ticket.assignedTo?.fullName || "—"}</strong>
              </div>

              <div>
                <span>Assigned By</span>
                <strong>{ticket.assignedBy?.fullName || "—"}</strong>
              </div>
            </div>
          </section>

          {/* Status history */}
          <section className="technician-detail-card">
            <div className="technician-detail-section-heading">
              <History size={19} />
              <h2>Status History</h2>
            </div>

            {ticket.statusHistory?.length ? (
              <div className="technician-detail-history">
                {[...ticket.statusHistory]
                  .reverse()
                  .map((history, index) => (
                    <div
                      className="technician-detail-history-item"
                      key={`${history._id || history.status}-${index}`}
                    >
                      <span className="technician-detail-history-dot" />

                      <div>
                        <strong>{formatStatus(history.status)}</strong>

                        <span>
                          {history.changedBy?.fullName || "System"}
                        </span>

                        <time>{formatDate(history.createdAt)}</time>

                        {history.note && <p>{history.note}</p>}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="technician-detail-empty">
                <Clock size={24} />
                <p>No status history available.</p>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

export default TechnicianTicketDetails;
