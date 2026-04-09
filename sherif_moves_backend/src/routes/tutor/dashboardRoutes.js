import express from "express";
import { getTutorDashboard } from "../../controllers/tutor/dashboardController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const tutorDashboardRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Tutor - Dashboard
 *   description: Tutor dashboard statistics and session list
 */

/**
 * @swagger
 * /api/tutor/dashboard:
 *   get:
 *     summary: Get Tutor Dashboard Data
 *     tags: [Tutor - Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard fetched successfully
 *       404:
 *         description: Tutor not found
 */
tutorDashboardRouter.get("/", protect, getTutorDashboard);

export default tutorDashboardRouter;