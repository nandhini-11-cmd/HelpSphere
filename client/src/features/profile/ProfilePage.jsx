import { useEffect, useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import * as Yup from "yup";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  BriefcaseBusiness,
  KeyRound,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import authService from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { profileSchema } from "../../validation/authSchema";

import "./profile.css";

const formatRole = (role) => {
  if (!role) return "Unknown";
  return role.charAt(0).toUpperCase() + role.slice(1);
};

function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { success, error } = useToast();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const response = await authService.getCurrentUser();
        const authenticatedUser = response?.data?.user;

        if (!authenticatedUser) {
          throw new Error("Profile information was not returned.");
        }

        if (isMounted) {
          setProfile(authenticatedUser);
        }
      } catch (err) {
        if (isMounted) {
          const message =
            err.response?.data?.message ||
            "Unable to load profile information.";

          setLoadError(message);
          error(message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [error]);

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      const response = await authService.updateProfile({
        fullName: values.fullName,
        department: values.department,
        specialization: values.specialization,
        specializationDetails: values.specializationDetails,
      });

      const updatedProfile = response?.data?.user;

      if (!updatedProfile) {
        throw new Error("Updated profile information was not returned.");
      }

      setProfile(updatedProfile);
      updateUser({
        ...user,
        ...updatedProfile,
      });

      success("Profile updated successfully.");
    } catch (err) {
      error(
        err.response?.data?.message ||
          err.message ||
          "Unable to update profile."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-page-status">
        <span className="profile-page-spinner" />
        <p>Loading profile...</p>
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <div className="profile-page-status profile-page-error">
        <AlertCircle size={32} />
        <h2>Unable to load profile</h2>
        <p>{loadError || "Profile information is unavailable."}</p>
      </div>
    );
  }

  const isTechnician = profile.role === "technician";
  const hasDepartment = ["employee", "technician"].includes(profile.role);
  const profileValidationSchema = profileSchema.shape({
    department: hasDepartment
      ? Yup.string()
          .trim()
          .min(2, "Department must contain at least 2 characters.")
          .max(100, "Department cannot exceed 100 characters.")
          .required("Department is required.")
      : Yup.string().notRequired(),
    specialization: isTechnician
      ? Yup.string()
          .oneOf(
            [
              "Hardware Support",
              "Software Support",
              "Network Support",
              "Database Support",
              "System Administration",
              "Security Support",
              "IT Infrastructure",
              "Other",
            ],
            "Select a valid specialization."
          )
          .required("Specialization is required.")
      : Yup.string().notRequired(),
  });

  return (
    <div className="profile-page">
      <div className="profile-page-heading">
        <div>
          <span>ACCOUNT PROFILE</span>
          <h1>My Profile</h1>
          <p>View your account details and update permitted personal information.</p>
        </div>

        <Link to="/change-password" className="profile-change-password">
          <KeyRound size={17} />
          Change Password
        </Link>
      </div>

      <div className="profile-page-grid">
        <section className="profile-summary-card">
          <div className="profile-summary-avatar">
            {profile.fullName?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <h2>{profile.fullName}</h2>
          <p>{formatRole(profile.role)}</p>

          <div className="profile-summary-details">
            <div>
              <Mail size={17} />
              <span>Email</span>
              <strong>{profile.email || "—"}</strong>
            </div>

            {profile.employeeId && (
              <div>
                <UserRound size={17} />
                <span>Employee ID</span>
                <strong>{profile.employeeId}</strong>
              </div>
            )}

            <div>
              <ShieldCheck size={17} />
              <span>Role</span>
              <strong>{formatRole(profile.role)}</strong>
            </div>

            <div>
              <BriefcaseBusiness size={17} />
              <span>Account Status</span>
              <strong className={`profile-status-${profile.status}`}>
                {formatRole(profile.status)}
              </strong>
            </div>
          </div>
        </section>

        <section className="profile-form-card">
          <div className="profile-form-heading">
            <h2>Personal Information</h2>
            <p>Role, employee ID and account status cannot be changed here.</p>
          </div>

          <Formik
            initialValues={{
              fullName: profile.fullName || "",
              department: profile.department || "",
              specialization: profile.specialization || "",
              specializationDetails:
                profile.specializationDetails || "",
            }}
            enableReinitialize
            validationSchema={profileValidationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting, values }) => (
              <Form className="profile-form">
                <div className="profile-field">
                  <label htmlFor="fullName">Full Name</label>
                  <Field id="fullName" name="fullName" />
                  <ErrorMessage
                    name="fullName"
                    component="span"
                    className="profile-field-error"
                  />
                </div>

                {hasDepartment && (
                  <div className="profile-field">
                    <label htmlFor="department">Department</label>
                    <Field id="department" name="department" />
                    <ErrorMessage
                      name="department"
                      component="span"
                      className="profile-field-error"
                    />
                  </div>
                )}

                {isTechnician && (
                  <>
                    <div className="profile-field">
                      <label htmlFor="specialization">Specialization</label>
                      <Field
                        as="select"
                        id="specialization"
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
                        className="profile-field-error"
                      />
                    </div>

                    {values.specialization === "Other" && (
                      <div className="profile-field">
                        <label htmlFor="specializationDetails">
                          Specialization Details
                        </label>
                        <Field
                          id="specializationDetails"
                          name="specializationDetails"
                        />
                        <ErrorMessage
                          name="specializationDetails"
                          component="span"
                          className="profile-field-error"
                        />
                      </div>
                    )}
                  </>
                )}

                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </Form>
            )}
          </Formik>
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
