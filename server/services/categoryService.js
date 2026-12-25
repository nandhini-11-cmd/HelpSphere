
import Category from "../models/Category.js";
import ApiError from "../utils/ApiError.js";

import { createActivity } from "./activityService.js";

// Create category
const createCategory = async (categoryData, adminId) => {
  try {
    const { name, description, isActive = true } = categoryData;

    const existingCategory = await Category.findOne({
      name: name.toLowerCase()
    });

    if (existingCategory) {
      throw new ApiError(409, "Category name already exists");
    }

    const category = await Category.create({
      name,
      description,
      isActive,
      createdBy: adminId
    });

    // Record category creation activity
    await createActivity({
      actor: adminId,
      action: "category_created",
      description: `Category "${category.name}" was created`,
      metadata: {
        categoryId: category._id,
        categoryName: category.name
      }
    });

    return category;
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "Category name already exists");
    }

    throw error;
  }
};

// Get categories
const getCategories = async (userRole) => {
  const filter = {};

  // Employees and technicians can see only active categories
  if (userRole !== "admin") {
    filter.isActive = true;
  }

  const categories = await Category.find(filter)
    .populate("createdBy", "fullName email")
    .sort({ createdAt: -1 });

  return categories;
};

// Update category
const updateCategory = async (categoryId, updateData, adminId) => {
  try {
    const category = await Category.findById(categoryId);

    if (!category) {
      throw new ApiError(404, "Category not found");
    }

    const { name, description, isActive } = updateData;

    // Capture previous values before updating
    const previousValues = {
      name: category.name,
      description: category.description,
      isActive: category.isActive
    };

    if (name !== undefined) {
      category.name = name;
    }

    if (description !== undefined) {
      category.description = description;
    }

    if (isActive !== undefined) {
      category.isActive = isActive;
    }

    await category.save();

    // Record category update activity
    const changes = {};

    if (previousValues.name !== category.name) {
      changes.name = {
        from: previousValues.name,
        to: category.name
      };
    }

    if (previousValues.description !== category.description) {
      changes.description = {
        from: previousValues.description,
        to: category.description
      };
    }

    if (previousValues.isActive !== category.isActive) {
      changes.isActive = {
        from: previousValues.isActive,
        to: category.isActive
      };
    }

    // Avoid creating activity when nothing actually changed
    if (Object.keys(changes).length > 0) {
      await createActivity({
        actor: adminId,
        action: "category_updated",
        description: `Category "${category.name}" was updated`,
        metadata: {
          categoryId: category._id,
          changes
        }
      });
    }

    return category;
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "Category name already exists");
    }

    throw error;
  }
};

export {
  createCategory,
  getCategories,
  updateCategory
};
