
import crypto from "crypto";

import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { createActivity } from "./activityService.js";

// Generate a secure temporary password
const generateTemporaryPassword = () => {
  return `Hs@${crypto.randomBytes(18).toString("base64url")}`;
};

// Create technician account
const createTechnician = async (technicianData, adminId) => {
  try {
    const {
      fullName,
      email,
      employeeId,
      department,
      specialization,
      specializationDetails
    } = technicianData;

    // Check whether email or employee ID already exists
    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { employeeId: employeeId.toUpperCase() }
      ]
    });

    if (existingUser) {
      if (existingUser.email === email.toLowerCase()) {
        throw new ApiError(409, "Email address is already registered");
      }

      throw new ApiError(409, "Employee ID is already registered");
    }

    // Generate temporary password
    const temporaryPassword = generateTemporaryPassword();

    // Create technician account
    const technician = await User.create({
      fullName,
      email: email.toLowerCase(),
      employeeId: employeeId.toUpperCase(),
      department,
      specialization,
      specializationDetails:
        specialization === "Other" ? specializationDetails : null,
      password: temporaryPassword,
      role: "technician",
      status: "active",
      mustChangePassword: true,
      createdBy: adminId
    });

    // Record technician creation activity
    await createActivity({
      actor: adminId,
      action: "user_created",
      description: `Technician account created for ${technician.fullName}`,
      metadata: {
        userId: technician._id,
        fullName: technician.fullName,
        employeeId: technician.employeeId,
        role: technician.role,
        department: technician.department
      }
    });

    return {
      technician: {
        id: technician._id,
        fullName: technician.fullName,
        email: technician.email,
        employeeId: technician.employeeId,
        department: technician.department,
        specialization: technician.specialization,
        specializationDetails: technician.specializationDetails,
        role: technician.role,
        status: technician.status,
        mustChangePassword: technician.mustChangePassword
      },
      temporaryPassword
    };
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(
        409,
        "Email address or Employee ID is already registered"
      );
    }

    throw error;
  }
};

// Get all users
const getAllUsers = async () => {
  const users = await User.find({
    role: { $in: ["employee", "technician"] }
  })
    .select("-password")
    .sort({ createdAt: -1 });

  return users;
};

// Update user details or status
const updateUser = async (userId, updateData, adminId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User account not found");
  }

  // Prevent modifying admin accounts through this service
  if (user.role === "admin") {
    throw new ApiError(
      403,
      "Admin account cannot be modified through this operation"
    );
  }

  const {
    fullName,
    department,
    specialization,
    specializationDetails,
    status
  } = updateData;

  const previousStatus = user.status;

  if (fullName !== undefined) {
    user.fullName = fullName;
  }

  if (department !== undefined) {
    user.department = department;
  }

  if (status !== undefined) {
    user.status = status;
  }

  // Specialization is applicable only to technicians
  if (specialization !== undefined || specializationDetails !== undefined) {
    if (user.role !== "technician") {
      throw new ApiError(
        400,
        "Specialization can only be updated for technician accounts"
      );
    }

    if (specialization !== undefined) {
      user.specialization = specialization;

      if (specialization !== "Other") {
        user.specializationDetails = null;
      }
    }

    if (specializationDetails !== undefined) {
      user.specializationDetails = specializationDetails;
    }

    if (
      user.specialization === "Other" &&
      !user.specializationDetails?.trim()
    ) {
      throw new ApiError(
        400,
        "Please specify the technician specialization"
      );
    }
  }

  await user.save();

  // Record activity only when account status actually changes
  if (status !== undefined && previousStatus !== user.status) {
    await createActivity({
      actor: adminId,
      action: "user_status_updated",
      description: `${user.fullName}'s account was ${user.status}`,
      metadata: {
        userId: user._id,
        previousStatus,
        newStatus: user.status,
        role: user.role
      }
    });
  }

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    employeeId: user.employeeId,
    department: user.department,
    specialization: user.specialization,
    specializationDetails: user.specializationDetails,
    role: user.role,
    status: user.status
  };
};

// Reset technician password by Admin
const resetTechnicianPassword = async (userId, adminId) => {
  const technician = await User.findById(userId);

  if (!technician) {
    throw new ApiError(404, "Technician account not found");
  }

  if (technician.role !== "technician") {
    throw new ApiError(
      400,
      "Password reset is available only for technician accounts"
    );
  }

  const temporaryPassword = generateTemporaryPassword();

  technician.password = temporaryPassword;
  technician.mustChangePassword = true;

  await technician.save();

  await createActivity({
    actor: adminId,
    action: "user_password_reset",
    description: `Password reset for technician ${technician.fullName}`,
    metadata: {
      userId: technician._id,
      fullName: technician.fullName,
      employeeId: technician.employeeId,
      role: technician.role
    }
  });

  return {
    technician: {
      id: technician._id,
      fullName: technician.fullName,
      email: technician.email,
      employeeId: technician.employeeId,
      role: technician.role,
      mustChangePassword: technician.mustChangePassword
    },
    temporaryPassword
  };
};


export {
  createTechnician,
  getAllUsers,
  updateUser,
  resetTechnicianPassword
};
