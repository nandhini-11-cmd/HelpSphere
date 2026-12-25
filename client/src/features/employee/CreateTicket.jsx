
import { useEffect, useRef, useState } from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Ticket,
  FileText,
  Folder,
  Flag,
  Send,
  RotateCcw,
  AlertCircle,
  Upload,
  Paperclip,
  X,
  File
} from "lucide-react";

import ticketService from "../../services/ticketService";
import categoryService from "../../services/categoryService";
import attachmentService from "../../services/attachmentService";
import { useToast } from "../../context/ToastContext";

import "./employee.css";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx"
];

const createTicketSchema = Yup.object({
  title: Yup.string()
    .trim()
    .min(5, "Title must contain at least 5 characters")
    .max(150, "Title cannot exceed 150 characters")
    .required("Ticket title is required"),

  description: Yup.string()
    .trim()
    .min(10, "Description must contain at least 10 characters")
    .max(3000, "Description cannot exceed 3000 characters")
    .required("Ticket description is required"),

  category: Yup.string()
    .required("Please select a category"),

  priority: Yup.string()
    .oneOf(
      ["critical", "high", "medium", "low"],
      "Please select a valid priority"
    )
    .required("Please select a priority")
});

function CreateTicket() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const { success, error, warning } = useToast();

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const response = await categoryService.getCategories();
        const categoryList = response?.data?.categories || [];

        if (isMounted) {
          setCategories(categoryList);
        }
      } catch (err) {
        if (isMounted) {
          const message =
            err.response?.data?.message ||
            "Unable to load ticket categories.";

          setCategoryError(message);
          error(message);
        }
      } finally {
        if (isMounted) {
          setCategoriesLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, [error]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setFileError("");
    setSelectedFile(null);

    if (!file) return;

    const extension = file.name.split(".").pop().toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setFileError(
        "Unsupported file format. Please select an allowed document or image."
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFileError("File size cannot exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setFileError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      const ticketData = {
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category,
        priority: values.priority
      };

      // Step 1: Create the ticket.
      const createResponse = await ticketService.createTicket(ticketData);

      const createdTicket = createResponse?.data?.ticket;

      // Step 2: Upload attachment after ticket creation.
      if (selectedFile) {
        if (!createdTicket?._id) {
          warning(
            "Ticket created, but its attachment could not be uploaded. Please contact support."
          );
        } else {
          try {
            await attachmentService.uploadAttachment(
              createdTicket._id,
              selectedFile
            );

            success("Ticket and attachment created successfully!");
          } catch (uploadError) {
            warning(
              uploadError.response?.data?.message ||
                "Ticket created successfully, but attachment upload failed. Please contact support."
            );
          }
        }
      } else {
        success("Ticket created successfully!");
      }

      resetForm();
      removeSelectedFile();

      navigate("/employee/tickets", {
        replace: true
      });
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to create ticket. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="employee-dashboard">
      <div className="employee-page-heading">
        <div>
          <Link to="/employee/tickets" className="employee-back-link">
            <ArrowLeft size={16} />
            Back to My Tickets
          </Link>

          <span className="employee-welcome-label">
            EMPLOYEE WORKSPACE
          </span>

          <h1>Create Support Ticket</h1>

          <p>
            Describe your issue and submit a request to the IT support team.
          </p>
        </div>
      </div>

      <section className="employee-form-section">
        <div className="employee-form-header">
          <div className="employee-form-header-icon">
            <Ticket size={22} />
          </div>

          <div>
            <h2>Ticket Information</h2>
            <p>Provide the details of the issue you are experiencing.</p>
          </div>
        </div>

        {categoryError && (
          <div className="employee-form-alert">
            <AlertCircle size={17} />
            <span>{categoryError}</span>
          </div>
        )}

        <Formik
          initialValues={{
            title: "",
            description: "",
            category: "",
            priority: "medium"
          }}
          validationSchema={createTicketSchema}
          onSubmit={handleSubmit}
        >
          {({
            errors,
            touched,
            isSubmitting,
            values,
            resetForm
          }) => (
            <Form className="employee-ticket-form">
              {/* Ticket Title */}
              <div className="employee-form-group">
                <label htmlFor="title">
                  Ticket Title <span>*</span>
                </label>

                <div className="employee-form-input">
                  <FileText size={18} />

                  <Field
                    id="title"
                    name="title"
                    type="text"
                    placeholder="Briefly describe your issue"
                    maxLength={150}
                  />
                </div>

                <div className="employee-field-footer">
                  {errors.title && touched.title ? (
                    <span className="employee-field-error">
                      {errors.title}
                    </span>
                  ) : (
                    <span />
                  )}

                  <small>{values.title.length}/150</small>
                </div>
              </div>

              {/* Category */}
              <div className="employee-form-group">
                <label htmlFor="category">
                  Category <span>*</span>
                </label>

                <div className="employee-form-input">
                  <Folder size={18} />

                  <Field
                    as="select"
                    id="category"
                    name="category"
                    disabled={categoriesLoading || categories.length === 0}
                  >
                    <option value="">
                      {categoriesLoading
                        ? "Loading categories..."
                        : "Select a category"}
                    </option>

                    {categories.map((category) => (
                      <option
                        key={category._id}
                        value={category._id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </Field>
                </div>

                {errors.category && touched.category && (
                  <span className="employee-field-error">
                    {errors.category}
                  </span>
                )}

                {!categoriesLoading &&
                  !categoryError &&
                  categories.length === 0 && (
                    <span className="employee-field-hint">
                      No categories are currently available. Please contact
                      your administrator.
                    </span>
                  )}
              </div>

              {/* Priority */}
              <div className="employee-form-group">
                <label htmlFor="priority">
                  Priority <span>*</span>
                </label>

                <div className="employee-form-input">
                  <Flag size={18} />

                  <Field
                    as="select"
                    id="priority"
                    name="priority"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </Field>
                </div>

                {errors.priority && touched.priority && (
                  <span className="employee-field-error">
                    {errors.priority}
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="employee-form-group">
                <label htmlFor="description">
                  Issue Description <span>*</span>
                </label>

                <Field
                  as="textarea"
                  id="description"
                  name="description"
                  rows={6}
                  maxLength={3000}
                  placeholder="Explain your issue in detail. Include relevant information that will help the IT team understand and resolve it."
                  className="employee-description-input"
                />

                <div className="employee-field-footer">
                  {errors.description && touched.description ? (
                    <span className="employee-field-error">
                      {errors.description}
                    </span>
                  ) : (
                    <span />
                  )}

                  <small>{values.description.length}/3000</small>
                </div>
              </div>

              {/* Attachments */}
              <div className="employee-form-group">
                <label>
                  Attachments
                  <span className="employee-optional-label">
                    (Optional)
                  </span>
                </label>

                <div className="employee-attachment-box">
                  <input
                    ref={fileInputRef}
                    type="file"
                    id="ticketAttachment"
                    accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.xls,.xlsx"
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                    hidden
                  />

                  <label
                    htmlFor="ticketAttachment"
                    className="employee-attachment-upload"
                  >
                    <Upload size={23} />

                    <strong>Click to upload a file</strong>

                    <span>
                      JPG, PNG, PDF, DOC, DOCX, XLS, XLSX
                    </span>

                    <small>Maximum file size: 5 MB</small>
                  </label>

                  {selectedFile && (
                    <div className="employee-selected-file">
                      <div className="employee-selected-file-icon">
                        <File size={20} />
                      </div>

                      <div className="employee-selected-file-info">
                        <strong>{selectedFile.name}</strong>
                        <span>
                          {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                        </span>
                      </div>

                      <button
                        type="button"
                        className="employee-remove-file"
                        onClick={removeSelectedFile}
                        disabled={isSubmitting}
                        aria-label="Remove attachment"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  )}

                  {fileError && (
                    <span className="employee-field-error">
                      {fileError}
                    </span>
                  )}
                </div>
              </div>

              {/* Form Actions */}
              <div className="employee-form-actions">
                <button
                  type="button"
                  className="employee-secondary-button"
                  onClick={() => {
                    resetForm();
                    removeSelectedFile();
                  }}
                  disabled={isSubmitting}
                >
                  <RotateCcw size={16} />
                  Reset
                </button>

                <button
                  type="button"
                  className="employee-cancel-button"
                  onClick={() => navigate("/employee/tickets")}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="employee-primary-button"
                  disabled={
                    isSubmitting ||
                    categoriesLoading ||
                    categories.length === 0 ||
                    Boolean(categoryError) ||
                    Boolean(fileError)
                  }
                >
                  <Send size={16} />

                  {isSubmitting ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </section>
    </div>
  );
}

export default CreateTicket;
