
import asyncHandler from "../utils/asyncHandler.js";
import { getActivities } from "../services/activityService.js";

const getActivitiesController = asyncHandler(async (req, res) => {
  const result = await getActivities(req.user, req.query);

  res.status(200).json({
    success: true,
    message: "Activities retrieved successfully.",
    data: result.activities,
    pagination: result.pagination
  });
});

export { getActivitiesController };
