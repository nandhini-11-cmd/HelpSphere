import { useEffect, useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {
  AlertCircle,
  Clock,
  Edit3,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";

import slaService from "../../services/slaService";
import { useToast } from "../../context/ToastContext";
import { slaSchema } from "../../validation/slaSchema";

import "./sla-management.css";

const formatMinutes = (minutes) => {
  if (!minutes) return "0 minutes";

  if (minutes >= 1440) {
    const days = minutes / 1440;
    return `${Number(days.toFixed(2))} day${days === 1 ? "" : "s"}`;
  }

  if (minutes >= 60) {
    const hours = minutes / 60;
    return `${Number(hours.toFixed(2))} hour${hours === 1 ? "" : "s"}`;
  }

  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
};

function SLAManagement() {
  const { success, error } = useToast();

  const [policies, setPolicies] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchSLAData = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const [policiesResponse, overviewResponse] = await Promise.all([
        slaService.getPolicies(),
        slaService.getOverview(),
      ]);

      setPolicies(policiesResponse?.data || []);
      setOverview(overviewResponse?.data || null);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to load SLA information.";

      setLoadError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSLAData();
    // Initial page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (values, { setSubmitting }) => {
    if (!editingPolicy) return;

    try {
      setSaving(true);

      await slaService.updatePolicy(editingPolicy.priority, {
        responseTimeMinutes: Number(values.responseTimeMinutes),
        resolutionTimeMinutes: Number(values.resolutionTimeMinutes),
        isActive: values.isActive,
      });

      success("SLA policy updated successfully.");
      setEditingPolicy(null);
      await fetchSLAData();
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to update SLA policy."
      );
    } finally {
      setSaving(false);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="sla-management-page-status">
        <span className="sla-management-spinner" />
        <p>Loading SLA policies...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="sla-management-page-status sla-management-error">
        <AlertCircle size={32} />
        <h2>Unable to load SLA management</h2>
        <p>{loadError}</p>
        <button type="button" onClick={fetchSLAData}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="sla-management-page">
      <div className="sla-management-heading">
        <div>
          <span>ADMIN WORKSPACE</span>
          <h1>SLA Management</h1>
          <p>Configure response and resolution targets by priority.</p>
        </div>
        <button type="button" onClick={fetchSLAData}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="sla-management-overview">
        <div>
          <ShieldCheck size={22} />
          <span>Response Compliance</span>
          <strong>{overview?.response?.compliancePercentage ?? 0}%</strong>
        </div>
        <div>
          <Clock size={22} />
          <span>Resolution Compliance</span>
          <strong>{overview?.resolution?.compliancePercentage ?? 0}%</strong>
        </div>
        <div>
          <AlertCircle size={22} />
          <span>Response Breaches</span>
          <strong>{overview?.response?.breached ?? 0}</strong>
        </div>
        <div>
          <AlertCircle size={22} />
          <span>Resolution Breaches</span>
          <strong>{overview?.resolution?.breached ?? 0}</strong>
        </div>
      </div>

      <section className="sla-management-panel">
        <div className="sla-management-panel-heading">
          <div>
            <Clock size={18} />
            <h2>SLA Policies</h2>
          </div>
          <span>{policies.length} priorities configured</span>
        </div>

        {policies.length === 0 ? (
          <div className="sla-management-empty">
            <Clock size={34} />
            <h3>No SLA policies found</h3>
            <p>Policies will be initialized automatically.</p>
          </div>
        ) : (
          <div className="sla-management-table-wrapper">
            <table className="sla-management-table">
              <thead>
                <tr>
                  <th>Priority</th>
                  <th>Response Target</th>
                  <th>Resolution Target</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {policies.map((policy) => (
                  <tr key={policy._id || policy.priority}>
                    <td>
                      <span
                        className={`sla-management-priority sla-management-${policy.priority}`}
                      >
                        {policy.priority}
                      </span>
                    </td>
                    <td>{formatMinutes(policy.responseTimeMinutes)}</td>
                    <td>{formatMinutes(policy.resolutionTimeMinutes)}</td>
                    <td>
                      <span
                        className={`sla-management-status ${
                          policy.isActive ? "active" : "inactive"
                        }`}
                      >
                        {policy.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setEditingPolicy(policy)}
                      >
                        <Edit3 size={15} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingPolicy && (
        <div
          className="sla-management-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setEditingPolicy(null);
            }
          }}
        >
          <div className="sla-management-modal">
            <div className="sla-management-modal-header">
              <div>
                <span>EDIT SLA POLICY</span>
                <h2>{editingPolicy.priority} priority</h2>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditingPolicy(null)}
                aria-label="Close SLA form"
              >
                <X size={20} />
              </button>
            </div>

            <Formik
              initialValues={{
                responseTimeMinutes:
                  editingPolicy.responseTimeMinutes || 1,
                resolutionTimeMinutes:
                  editingPolicy.resolutionTimeMinutes || 1,
                isActive: editingPolicy.isActive ?? true,
              }}
              enableReinitialize
              validationSchema={slaSchema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting }) => (
                <Form>
                  <div className="sla-management-modal-body">
                    <div className="sla-management-field">
                      <label htmlFor="responseTimeMinutes">
                        Response Time (minutes)
                      </label>
                      <Field
                        id="responseTimeMinutes"
                        name="responseTimeMinutes"
                        type="number"
                        min="1"
                      />
                      <ErrorMessage
                        name="responseTimeMinutes"
                        component="span"
                        className="sla-management-field-error"
                      />
                    </div>

                    <div className="sla-management-field">
                      <label htmlFor="resolutionTimeMinutes">
                        Resolution Time (minutes)
                      </label>
                      <Field
                        id="resolutionTimeMinutes"
                        name="resolutionTimeMinutes"
                        type="number"
                        min="1"
                      />
                      <ErrorMessage
                        name="resolutionTimeMinutes"
                        component="span"
                        className="sla-management-field-error"
                      />
                    </div>

                    <label className="sla-management-checkbox">
                      <Field type="checkbox" name="isActive" />
                      Policy is active
                    </label>

                    <div className="sla-management-modal-footer">
                      <button
                        type="button"
                        className="sla-management-secondary"
                        disabled={saving || isSubmitting}
                        onClick={() => setEditingPolicy(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="sla-management-primary"
                        disabled={saving || isSubmitting}
                      >
                        {saving ? "Saving..." : "Update Policy"}
                      </button>
                    </div>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}
    </div>
  );
}

export default SLAManagement;