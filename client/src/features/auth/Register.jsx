import { useState } from "react";
import { Formik, Form, Field } from "formik";
import { Link, useNavigate } from "react-router-dom";

import {
  Headset,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  IdCard,
  Building2,
} from "lucide-react";

import { useToast } from "../../context/ToastContext";
import authService from "../../services/authService";
import { registerSchema } from "../../validation/authSchema";

import "./auth.css";

function Register() {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      const { confirmPassword, ...registrationData } = values;

      await authService.register({
        ...registrationData,
        fullName: registrationData.fullName.trim(),
        email: registrationData.email.trim().toLowerCase(),
        employeeId: registrationData.employeeId.trim(),
        department: registrationData.department.trim(),
      });

      navigate("/login", {
        replace: true,
        state: {
          message: "Registration successful. Please sign in.",
        },
      });
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="auth-brand-logo">
            <Headset size={30} />
          </div>

          <h1>HelpSphere</h1>

          <p className="auth-brand-tagline">
            IT Support. Simplified.
          </p>

          <div className="auth-brand-message">
            <h2>Your support journey starts here.</h2>
            <p>
              Create your employee account to raise support requests,
              track issues and collaborate with your IT team.
            </p>
          </div>

          <div className="auth-brand-footer">
            <ShieldCheck size={17} />
            Secure IT Support Management
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            <div className="auth-brand-logo">
              <Headset size={25} />
            </div>
            <span>HelpSphere</span>
          </div>

          <div className="auth-heading">
            <span className="auth-eyebrow">GET STARTED</span>
            <h2>Create your account</h2>
            <p>Enter your details to join HelpSphere.</p>
          </div>

          <Formik
            initialValues={{
              fullName: "",
              email: "",
              employeeId: "",
              department: "",
              password: "",
              confirmPassword: "",
            }}
            validationSchema={registerSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched, isSubmitting }) => (
              <Form className="auth-form register-form">
                <div className="form-field">
                  <label htmlFor="fullName">Full Name</label>

                  <div className="auth-input-wrapper">
                    <User size={18} />
                    <Field
                      id="fullName"
                      name="fullName"
                      placeholder="Enter your full name"
                    />
                  </div>

                  {errors.fullName && touched.fullName && (
                    <span className="field-error">{errors.fullName}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="email">Email Address</label>

                  <div className="auth-input-wrapper">
                    <Mail size={18} />
                    <Field
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Enter your work email"
                    />
                  </div>

                  {errors.email && touched.email && (
                    <span className="field-error">{errors.email}</span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="employeeId">Employee ID</label>

                  <div className="auth-input-wrapper">
                    <IdCard size={18} />
                    <Field
                      id="employeeId"
                      name="employeeId"
                      placeholder="Enter your employee ID"
                    />
                  </div>

                  {errors.employeeId && touched.employeeId && (
                    <span className="field-error">
                      {errors.employeeId}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="department">Department</label>

                  <div className="auth-input-wrapper">
                    <Building2 size={18} />

                    <Field
                      as="select"
                      id="department"
                      name="department"
                    >
                      <option value="">Select department</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Human Resources">Human Resources</option>
                      <option value="Finance">Finance</option>
                      <option value="Operations">Operations</option>
                      <option value="Sales">Sales</option>
                      <option value="Marketing">Marketing</option>
                      <option value="IT">IT</option>
                      <option value="Other">Other</option>
                    </Field>
                  </div>

                  {errors.department && touched.department && (
                    <span className="field-error">
                      {errors.department}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="password">Password</label>

                  <div className="auth-input-wrapper">
                    <Lock size={18} />

                    <Field
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a password"
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {errors.password && touched.password && (
                    <span className="field-error">
                      {errors.password}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="confirmPassword">
                    Confirm Password
                  </label>

                  <div className="auth-input-wrapper">
                    <Lock size={18} />

                    <Field
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {errors.confirmPassword && touched.confirmPassword && (
                    <span className="field-error">
                      {errors.confirmPassword}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  className="auth-submit-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="auth-spinner" />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </Form>
            )}
          </Formik>

          <div className="auth-register-link">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </div>

          <p className="auth-security-note">
            <ShieldCheck size={15} />
            Your account is protected by secure authentication.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Register;