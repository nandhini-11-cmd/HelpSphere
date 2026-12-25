
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { getDashboardData } from "../services/dashboardService.js";

const getDashboardController = asyncHandler(async (req, res) => {
  const dashboardData = await getDashboardData(req.user);

  if (!dashboardData) {
    throw new ApiError(403, "You do not have permission to access the dashboard.");
  }

  res.status(200).json({
    success: true,
    message: "Dashboard data retrieved successfully.",
    data: dashboardData
  });
});

export { getDashboardController };
