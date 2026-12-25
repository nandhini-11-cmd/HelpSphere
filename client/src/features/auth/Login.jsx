
import { useEffect, useState } from "react";
import { Formik, Form, Field } from "formik";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Headset,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { useToast } from "../../context/ToastContext";
import { useAuth } from "../../context/AuthContext";
import { loginSchema } from "../../validation/authSchema";

import "./auth.css";

const getDashboardPath = (role) => {
  const dashboards = {
    admin: "/admin/dashboard",
    technician: "/technician/dashboard",
    employee: "/employee/dashboard",
  };

  return dashboards[role] || "/login";
};

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, login, loading } = useAuth();
  const { success, error } = useToast();

  const [showPassword, setShowPassword] = useState(false);

  // Display registration success message.
  useEffect(() => {
    if (location.state?.message) {
      success(location.state.message);

      navigate(location.pathname, {
        replace: true,
        state: null,
      });
    }
  }, [location, navigate, success]);

  // Handle login form submission.
  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      const loggedInUser = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      if (loggedInUser.mustChangePassword) {
        success("Login successful. Please change your temporary password.");

        navigate("/change-password", {
          replace: true,
        });

        return;
      }

      success("Welcome to HelpSphere!");

      navigate(getDashboardPath(loggedInUser.role), {
        replace: true,
      });
    } catch (err) {
      error(
        err.response?.data?.message ||
          err.message ||
          "Unable to log in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Redirect already authenticated users.
  if (user) {
    return (
      <Navigate
        to={
          user.mustChangePassword
            ? "/change-password"
            : getDashboardPath(user.role)
        }
        replace
      />
    );
  }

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
            <h2>Everything your IT team needs, in one place.</h2>

            <p>
              Manage support requests, collaborate with your IT team
              and keep every issue moving towards resolution.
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
            <span className="auth-eyebrow">WELCOME BACK</span>

            <h2>Sign in to your account</h2>

            <p>
              Enter your credentials to access your workspace.
            </p>
          </div>

          <Formik
            initialValues={{
              email: "",
              password: "",
            }}
            validationSchema={loginSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched, isSubmitting }) => (
              <Form className="auth-form">
                <div className="form-field">
                  <label htmlFor="email">Email address</label>

                  <div
                    className={`auth-input-wrapper ${
                      errors.email && touched.email
                        ? "input-invalid"
                        : ""
                    }`}
                  >
                    <Mail size={19} />

                    <Field
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      autoComplete="username"
                    />
                  </div>

                  {errors.email && touched.email && (
                    <span className="field-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <div className="password-label-row">
                    <label htmlFor="password">Password</label>

                    <Link to="/forgot-password">
                      Forgot password?
                    </Link>
                  </div>

                  <div
                    className={`auth-input-wrapper ${
                      errors.password && touched.password
                        ? "input-invalid"
                        : ""
                    }`}
                  >
                    <Lock size={19} />

                    <Field
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  {errors.password && touched.password && (
                    <span className="field-error">
                      {errors.password}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  className="auth-submit-button"
                  disabled={loading || isSubmitting}
                >
                  {loading || isSubmitting ? (
                    <>
                      <span className="auth-spinner" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight size={19} />
                    </>
                  )}
                </button>
              </Form>
            )}
          </Formik>

          <div className="auth-register-link">
            New employee?
            <Link to="/register"> Create an account</Link>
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

export default Login;
