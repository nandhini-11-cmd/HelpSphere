import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";

// Employee registration
const registerEmployee = async (userData) => {
  try {
    const { fullName, email, employeeId, department, password } = userData;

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

    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      employeeId: employeeId.toUpperCase(),
      department,
      password,
      role: "employee"
    });

    return {
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        employeeId: user.employeeId,
        department: user.department,
        role: user.role
      }
    };
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, "Email address or Employee ID is already registered");
    }

    throw error;
  }
};

// User login
const loginUser = async (email, password) => {
  const user = await User.findOne({
    email: email.toLowerCase()
  }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (user.status !== "active") {
    throw new ApiError(403, "Your account is inactive. Please contact the administrator");
  }

  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      employeeId: user.employeeId,
      department: user.department,
      role: user.role,
      mustChangePassword: user.mustChangePassword
    },
    token
  };
};

// Change password
const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select("+password");

  if (!user) {
    throw new ApiError(404, "User account not found");
  }

  const isPasswordCorrect = await user.comparePassword(currentPassword);

  if (!isPasswordCorrect) {
    throw new ApiError(400, "Current password is incorrect");
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, "New password must be different from current password");
  }

  user.password = newPassword;
  user.mustChangePassword = false;

  await user.save();

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    mustChangePassword: user.mustChangePassword
  };
};

// Update permitted profile fields for the authenticated user.
const updateProfile = async (userId, profileData) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User account not found");
  }

  const {
    fullName,
    department,
    specialization,
    specializationDetails
  } = profileData;

  user.fullName = fullName;

  if (
    ["employee", "technician"].includes(user.role) &&
    department !== undefined
  ) {
    user.department = department;
  }

  if (user.role === "technician") {
    if (specialization !== undefined) {
      user.specialization = specialization;
    }

    if (specialization !== undefined) {
      user.specializationDetails =
        specialization === "Other"
          ? specializationDetails
          : null;
    }
  }

  await user.save();

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    employeeId: user.employeeId,
    department: user.department,
    specialization: user.specialization,
    specializationDetails: user.specializationDetails,
    role: user.role,
    status: user.status,
    mustChangePassword: user.mustChangePassword
  };
};

export {
  registerEmployee,
  loginUser,
  changePassword,
  updateProfile
};