import {
  registerEmployee,
  loginUser,
  changePassword,
  updateProfile
} from "../services/authService.js";

import asyncHandler from "../utils/asyncHandler.js";

// Employee registration
const register = asyncHandler(async (req, res) => {
  const result = await registerEmployee(req.body);

  res.status(201).json({
    success: true,
    message: "Employee registered successfully",
    data: result
  });
});

// User login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await loginUser(email, password);

  res.cookie("token", result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000
  });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: result.user
    }
  });
});

// Change password
const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const result = await changePassword(
    req.user.id,
    currentPassword,
    newPassword
  );

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
    data: {
      user: result
    }
  });
});

// Update the authenticated user's permitted profile fields.
const updateProfileDetails = asyncHandler(async (req, res) => {
  const user = await updateProfile(req.user.id, req.body);

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: {
      user
    }
  });
});

// User logout
const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
});
// Get currently authenticated user
const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "User session verified",
    data: {
      user: req.user
    }
  });
});

export {
  register,
  login,
  updatePassword,
  updateProfileDetails,
  logout,
  getCurrentUser
};