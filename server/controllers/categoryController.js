
import {
  createCategory,
  getCategories,
  updateCategory
} from "../services/categoryService.js";

import asyncHandler from "../utils/asyncHandler.js";

// Create category
const createCategoryController = asyncHandler(async (req, res) => {
  const category = await createCategory(
    req.body,
    req.user.id
  );

  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: {
      category
    }
  });
});

// Get categories
const getCategoriesController = asyncHandler(async (req, res) => {
  const categories = await getCategories(req.user.role);

  res.status(200).json({
    success: true,
    message: "Categories retrieved successfully",
    data: {
      categories
    }
  });
});

// Update category
const updateCategoryController = asyncHandler(async (req, res) => {
  const category = await updateCategory(
    req.params.categoryId,
    req.body,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Category updated successfully",
    data: {
      category
    }
  });
});

export {
  createCategoryController,
  getCategoriesController,
  updateCategoryController
};
