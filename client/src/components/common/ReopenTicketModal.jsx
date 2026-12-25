import { ErrorMessage, Field, Form, Formik } from "formik";
import { RotateCcw, X } from "lucide-react";

import { reopenTicketSchema } from "../../validation/ticketSchema";

import "./reopen-ticket-modal.css";

function ReopenTicketModal({
  ticket,
  open,
  loading,
  onClose,
  onConfirm,
}) {
  if (!open || !ticket) return null;

  return (
    <div
      className="reopen-ticket-modal-overlay"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <div
        className="reopen-ticket-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reopen-ticket-modal-title"
      >
        <div className="reopen-ticket-modal-header">
          <div>
            <span>REOPEN CLOSED TICKET</span>
            <h2 id="reopen-ticket-modal-title">
              {ticket.ticketNumber}
            </h2>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Close reopen confirmation"
          >
            <X size={20} />
          </button>
        </div>

        <Formik
          initialValues={{ reason: "" }}
          validationSchema={reopenTicketSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await onConfirm(values.reason.trim());
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting }) => (
            <Form>
              <div className="reopen-ticket-modal-body">
                <div className="reopen-ticket-modal-icon">
                  <RotateCcw size={23} />
                </div>

                <p>
                  Are you sure you want to reopen this ticket? Please
                  provide a reason so the support team can understand the
                  issue.
                </p>

                <div className="reopen-ticket-modal-field">
                  <label htmlFor="reopen-reason">
                    Reason for Reopening
                  </label>

                  <Field
                    as="textarea"
                    id="reopen-reason"
                    name="reason"
                    rows="4"
                    maxLength="500"
                    placeholder="Explain why this ticket needs to be reopened"
                  />

                  <ErrorMessage
                    name="reason"
                    component="span"
                    className="reopen-ticket-modal-error"
                  />
                </div>

                <div className="reopen-ticket-modal-footer">
                  <button
                    type="button"
                    className="reopen-ticket-modal-secondary"
                    disabled={loading || isSubmitting}
                    onClick={onClose}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="reopen-ticket-modal-primary"
                    disabled={loading || isSubmitting}
                  >
                    <RotateCcw size={16} />
                    {loading || isSubmitting
                      ? "Reopening..."
                      : "Confirm Reopen"}
                  </button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default ReopenTicketModal;
