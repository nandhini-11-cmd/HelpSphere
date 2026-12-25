import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { Link, useNavigate } from "react-router-dom";

import {
  LockKeyhole,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import authService from "../../services/authService";
import { changePasswordSchema } from "../../validation/authSchema";

import "./auth.css";

function ChangePassword() {
  const { user, updateUser } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      const response = await authService.changePassword({
  currentPassword: values.currentPassword,
  newPassword: values.newPassword,
  confirmPassword: values.confirmPassword,
});

      const updatedUser = response?.data?.user;

      updateUser({
        ...user,
        ...(updatedUser || {}),
        mustChangePassword: false,
      });

      success("Password changed successfully!");

      navigate(`/${user.role}/dashboard`, {
        replace: true,
      });
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to change your password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="auth-brand-logo">
            <ShieldCheck size={32} />
          </div>

          <h1>HelpSphere</h1>

          <p className="auth-brand-subtitle">
            IT Support & Issue Tracking System
          </p>

          <div className="auth-brand-message">
            <h2>Keep your account secure.</h2>
            <p>
              Create a strong password to protect your account and
              access HelpSphere securely.
            </p>
          </div>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-heading">
            <div className="auth-heading-icon">
              <LockKeyhole size={24} />
            </div>

            <h2>Change Password</h2>

            <p>
              Enter your current password and choose a new password.
            </p>
          </div>

          {user?.mustChangePassword && (
            <div className="auth-info-message">
              You must change your temporary password before continuing.
            </div>
          )}

          <Formik
            initialValues={{
              currentPassword: "",
              newPassword: "",
              confirmPassword: "",
            }}
            validationSchema={changePasswordSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form className="auth-form">
                <div className="auth-field">
                  <label htmlFor="currentPassword">
                    Current Password
                  </label>

                  <div className="auth-input-wrapper">
                    <LockKeyhole size={18} />

                    <Field
                      id="currentPassword"
                      name="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      placeholder="Enter current password"
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowCurrentPassword((value) => !value)
                      }
                      aria-label={
                        showCurrentPassword
                          ? "Hide current password"
                          : "Show current password"
                      }
                    >
                      {showCurrentPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  <ErrorMessage
                    name="currentPassword"
                    component="span"
                    className="field-error"
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="newPassword">New Password</label>

                  <div className="auth-input-wrapper">
                    <LockKeyhole size={18} />

                    <Field
                      id="newPassword"
                      name="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Enter new password"
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowNewPassword((value) => !value)
                      }
                      aria-label={
                        showNewPassword
                          ? "Hide new password"
                          : "Show new password"
                      }
                    >
                      {showNewPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  <ErrorMessage
                    name="newPassword"
                    component="span"
                    className="field-error"
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="confirmPassword">
                    Confirm New Password
                  </label>

                  <div className="auth-input-wrapper">
                    <LockKeyhole size={18} />

                    <Field
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm new password"
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  <ErrorMessage
                    name="confirmPassword"
                    component="span"
                    className="field-error"
                  />
                </div>

                <button
                  type="submit"
                  className="auth-submit-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Updating Password..."
                    : "Update Password"}
                </button>
              </Form>
            )}
          </Formik>

          {!user?.mustChangePassword && (
            <div className="auth-bottom-link">
              <Link to={`/${user?.role}/dashboard`}>
                Back to Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChangePassword;