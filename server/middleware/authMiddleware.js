import jwt from "jsonwebtoken";

import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const getTokenFromCookie = (cookieHeader = "") => {
  const tokenCookie = cookieHeader
    .split(";")
    .find((item) => item.trim().startsWith("token="));

  return tokenCookie
    ? decodeURIComponent(tokenCookie.trim().substring(6))
    : null;
};

const protect = asyncHandler(async (req, res, next) => {
  const token = getTokenFromCookie(req.headers.cookie);

  if (!token) {
    throw new ApiError(401, "Authentication required. Please log in.");
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(401, "Your session has expired. Please log in again.");
    }

    throw new ApiError(401, "Invalid authentication token. Please log in again.");
  }

  const user = await User.findById(decoded.id).select(
    "_id fullName email employeeId department specialization specializationDetails role status mustChangePassword"
  );

  if (!user) {
    throw new ApiError(401, "User account not found. Please log in again.");
  }

  if (user.status !== "active") {
    throw new ApiError(403, "Your account is inactive. Please contact the administrator.");
  }

  req.user = {
    id: user._id.toString(),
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

  next();
});

export default protect;