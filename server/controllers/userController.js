import {
  createTechnician,
  getAllUsers,
  updateUser,resetTechnicianPassword
} from "../services/userService.js";

import asyncHandler from "../utils/asyncHandler.js";

// Create technician
const createTechnicianAccount = asyncHandler(async (req, res) => {
  const result = await createTechnician(
    req.body,
    req.user.id
  );

  res.status(201).json({
    success: true,
    message: "Technician account created successfully",
    data: result
  });
});

// Get all users
const getUsers = asyncHandler(async (req, res) => {
  const users = await getAllUsers();

  res.status(200).json({
    success: true,
    message: "Users retrieved successfully",
    data: {
      users
    }
  });
});

// Update user
// Update user
const updateUserDetails = asyncHandler(async (req, res) => {
  const user = await updateUser(
    req.params.userId,
    req.body,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "User details updated successfully",
    data: {
      user
    }
  });
});

// Reset technician password
const resetTechnicianPasswordController = asyncHandler(async (req, res) => {
  const result = await resetTechnicianPassword(
    req.params.userId,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Technician password reset successfully",
    data: result
  });
});


export {
  createTechnicianAccount,
  getUsers,
  updateUserDetails,
  resetTechnicianPasswordController
};