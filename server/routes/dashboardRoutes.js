
import express from "express";
import protect from "../middleware/authMiddleware.js";
import forcePasswordChange from "../middleware/forcePasswordChange.js";
import { getDashboardController } from "../controllers/dashboardController.js";

const router = express.Router();

router.use(protect, forcePasswordChange);

router.get("/", getDashboardController);

export default router;
