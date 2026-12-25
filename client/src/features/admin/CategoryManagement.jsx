import { useEffect, useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {
  AlertCircle,
  Check,
  Edit3,
  FolderKanban,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";

import categoryService from "../../services/categoryService";
import { useToast } from "../../context/ToastContext";
import { categorySchema } from "../../validation/categorySchema";

import "./category-management.css";

function CategoryManagement() {
  const { success, error } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const response = await categoryService.getCategories();
      setCategories(response?.data?.categories || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to load categories.";

      setLoadError(message);
      error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCategories();
    // Initial page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (!saving) {
      setModalOpen(false);
      setEditingCategory(null);
    }
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setSaving(true);

      if (editingCategory) {
        await categoryService.updateCategory(editingCategory._id, {
          name: values.name,
          description: values.description,
          isActive: values.isActive,
        });
        success("Category updated successfully.");
      } else {
        await categoryService.createCategory({
          name: values.name,
          description: values.description,
          isActive: values.isActive,
        });
        success("Category created successfully.");
      }

      setModalOpen(false);
      setEditingCategory(null);
      await fetchCategories();
    } catch (err) {
      error(
        err.response?.data?.message ||
          "Unable to save category."
      );
    } finally {
      setSaving(false);
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="category-management-page-status">
        <span className="category-management-spinner" />
        <p>Loading categories...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="category-management-page-status category-management-error">
        <AlertCircle size={32} />
        <h2>Unable to load categories</h2>
        <p>{loadError}</p>
        <button type="button" onClick={fetchCategories}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="category-management-page">
      <div className="category-management-heading">
        <div>
          <span>ADMIN WORKSPACE</span>
          <h1>Category Management</h1>
          <p>Create and maintain ticket categories.</p>
        </div>

        <button type="button" onClick={openCreateModal}>
          <Plus size={17} />
          Add Category
        </button>
      </div>

      <section className="category-management-panel">
        <div className="category-management-panel-heading">
          <div>
            <FolderKanban size={18} />
            <h2>Categories</h2>
          </div>
          <span>{categories.length} total</span>
        </div>

        {categories.length === 0 ? (
          <div className="category-management-empty">
            <FolderKanban size={34} />
            <h3>No categories found</h3>
            <p>Create the first category for ticket routing.</p>
          </div>
        ) : (
          <div className="category-management-table-wrapper">
            <table className="category-management-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Created By</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category._id}>
                    <td>
                      <strong>{category.name}</strong>
                    </td>
                    <td>{category.description}</td>
                    <td>
                      <span
                        className={`category-management-status ${
                          category.isActive ? "active" : "inactive"
                        }`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>{category.createdBy?.fullName || "—"}</td>
                    <td>{formatDate(category.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="category-management-edit"
                        onClick={() => openEditModal(category)}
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

      {modalOpen && (
        <div
          className="category-management-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="category-management-modal">
            <div className="category-management-modal-header">
              <div>
                <span>{editingCategory ? "EDIT CATEGORY" : "NEW CATEGORY"}</span>
                <h2>
                  {editingCategory ? "Update Category" : "Create Category"}
                </h2>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={closeModal}
                aria-label="Close category form"
              >
                <X size={20} />
              </button>
            </div>

            <Formik
              initialValues={{
                name: editingCategory?.name || "",
                description: editingCategory?.description || "",
                isActive: editingCategory?.isActive ?? true,
              }}
              enableReinitialize
              validationSchema={categorySchema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting }) => (
                <Form>
                  <div className="category-management-modal-body">
                    <div className="category-management-field">
                      <label htmlFor="category-name">Category Name</label>
                      <Field
                        id="category-name"
                        name="name"
                        placeholder="e.g. Network Support"
                      />
                      <ErrorMessage
                        name="name"
                        component="span"
                        className="category-management-field-error"
                      />
                    </div>

                    <div className="category-management-field">
                      <label htmlFor="category-description">
                        Description
                      </label>
                      <Field
                        as="textarea"
                        id="category-description"
                        name="description"
                        rows="4"
                        placeholder="Describe when this category should be used"
                      />
                      <ErrorMessage
                        name="description"
                        component="span"
                        className="category-management-field-error"
                      />
                    </div>

                    <label className="category-management-checkbox">
                      <Field type="checkbox" name="isActive" />
                      <span>
                        <Check size={14} />
                      </span>
                      Active category
                    </label>

                    <div className="category-management-modal-footer">
                      <button
                        type="button"
                        className="category-management-secondary"
                        disabled={saving || isSubmitting}
                        onClick={closeModal}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="category-management-primary"
                        disabled={saving || isSubmitting}
                      >
                        {saving
                          ? "Saving..."
                          : editingCategory
                            ? "Update Category"
                            : "Create Category"}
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

export default CategoryManagement;