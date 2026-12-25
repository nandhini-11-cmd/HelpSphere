
import { useEffect, useMemo, useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {
  Search,
  RefreshCw,
  Users,
  UserRound,
  ShieldCheck,
  KeyRound,
  Copy,
  Check,
  X,
  AlertCircle,
  Filter,
  UserPlus,
} from "lucide-react";

import adminService from "../../services/adminService";
import { useToast } from "../../context/ToastContext";
import { technicianSchema } from "../../validation/authSchema";

import "./admin-users.css";

function AdminUsers() {
  const { success, error } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedTechnician, setSelectedTechnician] = useState(null);
  const [resetting, setResetting] = useState(false);

  const [resetResult, setResetResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createResult, setCreateResult] = useState(null);
  const [createCopied, setCreateCopied] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await adminService.getAllUsers();
      setUsers(response?.data?.users || []);
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to load user information.";

      setLoadError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
    // Initial page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !search ||
        user.fullName?.toLowerCase().includes(search) ||
        user.email?.toLowerCase().includes(search) ||
        user.employeeId?.toLowerCase().includes(search);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  const employeeCount = users.filter(
    (user) => user.role === "employee"
  ).length;

  const technicianCount = users.filter(
    (user) => user.role === "technician"
  ).length;

  const activeCount = users.filter(
    (user) => user.status === "active"
  ).length;

  const formatRole = (role) => {
    if (!role) return "Unknown";

    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const openResetConfirmation = (technician) => {
    setSelectedTechnician(technician);
  };

  const closeResetConfirmation = () => {
    if (!resetting) {
      setSelectedTechnician(null);
    }
  };

  const handleResetPassword = async () => {
    if (!selectedTechnician) return;

    try {
      setResetting(true);

      const response = await adminService.resetTechnicianPassword(
        selectedTechnician._id
      );

      const result = response?.data;

      if (!result?.temporaryPassword) {
        throw new Error(
          "Password was reset, but the temporary password was not returned."
        );
      }

      setSelectedTechnician(null);
      setResetResult({
        technician: result.technician,
        temporaryPassword: result.temporaryPassword,
      });

      setCopied(false);
      success("Technician password reset successfully.");

      await fetchUsers();
    } catch (err) {
      error(
        err.response?.data?.message ||
          err.message ||
          "Unable to reset technician password."
      );
    } finally {
      setResetting(false);
    }
  };

  const closeCreateModal = () => {
    if (!creating) {
      setCreateModalOpen(false);
    }
  };

  const handleCreateTechnician = async (
    values,
    { setSubmitting, resetForm }
  ) => {
    try {
      setCreating(true);

      const response = await adminService.createTechnician({
        fullName: values.fullName,
        email: values.email,
        employeeId: values.employeeId,
        department: values.department,
        specialization: values.specialization,
        specializationDetails: values.specializationDetails,
      });

      const result = response?.data;

      if (!result?.technician || !result?.temporaryPassword) {
        throw new Error(
          "Technician was created, but account details were not returned."
        );
      }

      setCreateModalOpen(false);
      setCreateResult(result);
      setCreateCopied(false);
      resetForm();

      success("Technician account created successfully.");
      await fetchUsers();
    } catch (err) {
      error(
        err.response?.data?.message ||
          err.message ||
          "Unable to create technician account."
      );
    } finally {
      setCreating(false);
      setSubmitting(false);
    }
  };

  const handleCopyPassword = async () => {
    if (!resetResult?.temporaryPassword) return;

    try {
      await navigator.clipboard.writeText(
        resetResult.temporaryPassword
      );

      setCopied(true);
      success("Temporary password copied.");
    } catch {
      error("Unable to copy password. Please copy it manually.");
    }
  };

  const handleCopyCreatedPassword = async () => {
    if (!createResult?.temporaryPassword) return;

    try {
      await navigator.clipboard.writeText(
        createResult.temporaryPassword
      );
      setCreateCopied(true);
      success("Temporary password copied.");
    } catch {
      error("Unable to copy password. Please copy it manually.");
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setRoleFilter("all");
    setStatusFilter("all");
  };

  const closePasswordResult = () => {
    setResetResult(null);
    setCopied(false);
  };

  if (loading) {
    return (
      <div className="admin-users-loading">
        <span className="admin-users-spinner" />
        <p>Loading users...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="admin-users-error">
        <AlertCircle size={32} />
        <h3>Unable to load users</h3>
        <p>{loadError}</p>

        <button type="button" onClick={fetchUsers}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="admin-users-page">
      {/* Page heading */}
      <div className="admin-users-heading">
        <div>
          <span className="admin-users-eyebrow">
            ADMIN WORKSPACE
          </span>
          <h1>User Management</h1>
          <p>
            View employee and technician accounts and manage technician
            passwords.
          </p>
        </div>

        <div className="admin-users-heading-actions">
          <button
            type="button"
            className="admin-users-create"
            onClick={() => setCreateModalOpen(true)}
          >
            <UserPlus size={16} />
            Create Technician
          </button>

          <button
            type="button"
            className="admin-users-refresh"
            onClick={fetchUsers}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="admin-users-summary">
        <div>
          <Users size={21} />
          <span>Total Users</span>
          <strong>{users.length}</strong>
        </div>

        <div>
          <UserRound size={21} />
          <span>Employees</span>
          <strong>{employeeCount}</strong>
        </div>

        <div>
          <ShieldCheck size={21} />
          <span>Technicians</span>
          <strong>{technicianCount}</strong>
        </div>

        <div>
          <Check size={21} />
          <span>Active Accounts</span>
          <strong>{activeCount}</strong>
        </div>
      </div>

      {/* Search and filters */}
      <section className="admin-users-filter-panel">
        <div className="admin-users-filter-header">
          <div>
            <Filter size={17} />
            <h2>Search and Filters</h2>
          </div>

          <button type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        <div className="admin-users-filter-controls">
          <div className="admin-users-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, email or employee ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            aria-label="Filter by role"
          >
            <option value="all">All Roles</option>
            <option value="employee">Employee</option>
            <option value="technician">Technician</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </section>

      {/* Users table */}
      <section className="admin-users-table-panel">
        <div className="admin-users-table-heading">
          <div>
            <h2>User List</h2>
            <p>
              Showing {filteredUsers.length} of {users.length} users
            </p>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="admin-users-empty">
            <Users size={34} />
            <h3>No users found</h3>
            <p>Try changing your search or filter criteria.</p>
          </div>
        ) : (
          <div className="admin-users-table-wrapper">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Employee ID</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Specialization</th>
                  <th>Status</th>
                  <th>Created Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="admin-users-user-info">
                        <div className="admin-users-avatar">
                          {user.fullName?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div>
                          <strong>{user.fullName || "—"}</strong>
                          <span>{user.email || "—"}</span>
                        </div>
                      </div>
                    </td>

                    <td className="admin-users-employee-id">
                      {user.employeeId || "—"}
                    </td>

                    <td>
                      <span
                        className={`admin-users-role admin-users-role-${user.role}`}
                      >
                        {formatRole(user.role)}
                      </span>
                    </td>

                    <td>{user.department || "—"}</td>

                    <td>{user.specialization || "—"}</td>

                    <td>
                      <span
                        className={`admin-users-status admin-users-status-${user.status}`}
                      >
                        {formatRole(user.status)}
                      </span>
                    </td>

                    <td>{formatDate(user.createdAt)}</td>

                    <td>
                      {user.role === "technician" ? (
                        <button
                          type="button"
                          className="admin-users-reset-button"
                          title="Reset technician password"
                          onClick={() => openResetConfirmation(user)}
                        >
                          <KeyRound size={15} />
                          Reset Password
                        </button>
                      ) : (
                        <span className="admin-users-no-action">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create technician modal */}
      {createModalOpen && (
        <div
          className="admin-users-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCreateModal();
            }
          }}
        >
          <div className="admin-users-modal admin-users-create-modal">
            <div className="admin-users-modal-header">
              <div>
                <span>NEW TECHNICIAN ACCOUNT</span>
                <h2>Create Technician</h2>
              </div>

              <button
                type="button"
                disabled={creating}
                onClick={closeCreateModal}
                aria-label="Close technician form"
              >
                <X size={20} />
              </button>
            </div>

            <Formik
              initialValues={{
                fullName: "",
                email: "",
                employeeId: "",
                department: "",
                specialization: "",
                specializationDetails: "",
              }}
              validationSchema={technicianSchema}
              onSubmit={handleCreateTechnician}
            >
              {({ isSubmitting, values }) => (
                <Form>
                  <div className="admin-users-modal-body">
                    <div className="admin-users-create-form">
                      <div className="admin-users-create-field">
                        <label htmlFor="technician-fullName">Full Name</label>
                        <Field
                          id="technician-fullName"
                          name="fullName"
                          placeholder="Enter full name"
                        />
                        <ErrorMessage
                          name="fullName"
                          component="span"
                          className="admin-users-field-error"
                        />
                      </div>

                      <div className="admin-users-create-field">
                        <label htmlFor="technician-email">Email Address</label>
                        <Field
                          id="technician-email"
                          name="email"
                          type="email"
                          placeholder="technician@helpsphere.com"
                        />
                        <ErrorMessage
                          name="email"
                          component="span"
                          className="admin-users-field-error"
                        />
                      </div>

                      <div className="admin-users-create-field">
                        <label htmlFor="technician-employeeId">
                          Employee ID
                        </label>
                        <Field
                          id="technician-employeeId"
                          name="employeeId"
                          placeholder="TECH-001"
                        />
                        <ErrorMessage
                          name="employeeId"
                          component="span"
                          className="admin-users-field-error"
                        />
                      </div>

                      <div className="admin-users-create-field">
                        <label htmlFor="technician-department">
                          Department
                        </label>
                        <Field
                          id="technician-department"
                          name="department"
                          placeholder="IT Support"
                        />
                        <ErrorMessage
                          name="department"
                          component="span"
                          className="admin-users-field-error"
                        />
                      </div>

                      <div className="admin-users-create-field">
                        <label htmlFor="technician-specialization">
                          Specialization
                        </label>
                        <Field
                          as="select"
                          id="technician-specialization"
                          name="specialization"
                        >
                          <option value="">Select specialization</option>
                          <option>Hardware Support</option>
                          <option>Software Support</option>
                          <option>Network Support</option>
                          <option>Database Support</option>
                          <option>System Administration</option>
                          <option>Security Support</option>
                          <option>IT Infrastructure</option>
                          <option>Other</option>
                        </Field>
                        <ErrorMessage
                          name="specialization"
                          component="span"
                          className="admin-users-field-error"
                        />
                      </div>

                      {values.specialization === "Other" && (
                        <div className="admin-users-create-field">
                          <label htmlFor="technician-specializationDetails">
                            Specialization Details
                          </label>
                          <Field
                            id="technician-specializationDetails"
                            name="specializationDetails"
                            placeholder="Specify the specialization"
                          />
                          <ErrorMessage
                            name="specializationDetails"
                            component="span"
                            className="admin-users-field-error"
                          />
                        </div>
                      )}
                    </div>

                    <div className="admin-users-info-message">
                      A secure temporary password will be generated. The
                      technician must change it after the first login.
                    </div>

                    <div className="admin-users-modal-footer">
                      <button
                        type="button"
                        className="admin-users-secondary-button"
                        disabled={creating || isSubmitting}
                        onClick={closeCreateModal}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="admin-users-primary-button"
                        disabled={creating || isSubmitting}
                      >
                        {creating ? (
                          <>
                            <span className="admin-users-button-spinner" />
                            Creating...
                          </>
                        ) : (
                          <>
                            <UserPlus size={16} />
                            Create Technician
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* Created technician password result */}
      {createResult && (
        <div className="admin-users-modal-overlay">
          <div className="admin-users-modal admin-users-password-modal">
            <div className="admin-users-modal-header">
              <div>
                <span>TECHNICIAN CREATED</span>
                <h2>Temporary Password</h2>
              </div>

              <button
                type="button"
                onClick={() => setCreateResult(null)}
                aria-label="Close technician details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-users-modal-body">
              <div className="admin-users-success-icon">
                <Check size={25} />
              </div>

              <p className="admin-users-password-description">
                <strong>{createResult.technician?.fullName}</strong> was
                created successfully.
              </p>

              <label className="admin-users-password-label">
                Temporary password
              </label>

              <div className="admin-users-password-box">
                <code>{createResult.temporaryPassword}</code>
                <button
                  type="button"
                  onClick={handleCopyCreatedPassword}
                >
                  {createCopied ? <Check size={17} /> : <Copy size={17} />}
                  {createCopied ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="admin-users-info-message">
                Share this password securely. It will not be displayed
                again after closing this window.
              </div>

              <div className="admin-users-modal-footer">
                <button
                  type="button"
                  className="admin-users-primary-button"
                  onClick={() => setCreateResult(null)}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reset confirmation modal */}
      {selectedTechnician && (
        <div
          className="admin-users-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeResetConfirmation();
            }
          }}
        >
          <div className="admin-users-modal admin-users-confirm-modal">
            <div className="admin-users-modal-header">
              <div>
                <span>RESET PASSWORD</span>
                <h2>Confirm Password Reset</h2>
              </div>

              <button
                type="button"
                disabled={resetting}
                onClick={closeResetConfirmation}
                aria-label="Close confirmation"
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-users-modal-body">
              <div className="admin-users-warning-icon">
                <KeyRound size={23} />
              </div>

              <p>
                Are you sure you want to reset the password for this
                technician?
              </p>

              <div className="admin-users-selected-user">
                <strong>{selectedTechnician.fullName}</strong>
                <span>{selectedTechnician.email}</span>
                <span>
                  Employee ID: {selectedTechnician.employeeId || "—"}
                </span>
              </div>

              <div className="admin-users-info-message">
                A new temporary password will be generated. The technician
                will be required to change it after logging in.
              </div>

              <div className="admin-users-modal-footer">
                <button
                  type="button"
                  className="admin-users-secondary-button"
                  disabled={resetting}
                  onClick={closeResetConfirmation}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="admin-users-primary-button"
                  disabled={resetting}
                  onClick={handleResetPassword}
                >
                  {resetting ? (
                    <>
                      <span className="admin-users-button-spinner" />
                      Resetting...
                    </>
                  ) : (
                    <>
                      <KeyRound size={16} />
                      Confirm Reset
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Temporary password result modal */}
      {resetResult && (
        <div className="admin-users-modal-overlay">
          <div className="admin-users-modal admin-users-password-modal">
            <div className="admin-users-modal-header">
              <div>
                <span>PASSWORD RESET SUCCESSFUL</span>
                <h2>Temporary Password</h2>
              </div>

              <button
                type="button"
                onClick={closePasswordResult}
                aria-label="Close password details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin-users-modal-body">
              <div className="admin-users-success-icon">
                <Check size={25} />
              </div>

              <p className="admin-users-password-description">
                The password for{" "}
                <strong>{resetResult.technician?.fullName}</strong> has
                been reset successfully.
              </p>

              <label className="admin-users-password-label">
                New temporary password
              </label>

              <div className="admin-users-password-box">
                <code>{resetResult.temporaryPassword}</code>

                <button
                  type="button"
                  onClick={handleCopyPassword}
                  title="Copy temporary password"
                >
                  {copied ? <Check size={17} /> : <Copy size={17} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="admin-users-info-message">
                <strong>Important:</strong> Share this password securely
                with the technician. It will not be displayed again after
                closing this window. The technician must change the
                password after logging in.
              </div>

              <div className="admin-users-modal-footer">
                <button
                  type="button"
                  className="admin-users-primary-button"
                  onClick={closePasswordResult}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
