
import express from "express";
import protect from "../middleware/authMiddleware.js";
import forcePasswordChange from "../middleware/forcePasswordChange.js";
import { getActivitiesController } from "../controllers/activityController.js";

const router = express.Router();

router.use(protect, forcePasswordChange);

router.get("/", getActivitiesController);

export default router;
