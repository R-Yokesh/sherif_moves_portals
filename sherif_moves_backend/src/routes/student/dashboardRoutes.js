import express from "express";
import { getStudentDashboard, getStudentSessionById } from "../../controllers/StudentController/dashboardController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const dashboardRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Student - Dashboard
 *   description: Student dashboard APIs
 */

/**
 * @swagger
 * /api/student/dashboard:
 *   get:
 *     summary: Get student dashboard
 *     tags: [Student - Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard fetched successfully
 */
dashboardRouter.get("/", protect, getStudentDashboard);


/**
 * @swagger
 * /api/student/session/{session_id}:
 *   get:
 *     summary: Get particular session details
 *     tags: [Student - Dashboard]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: session_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Session fetched successfully
 */
dashboardRouter.get("/:session_id", protect, getStudentSessionById);

export default dashboardRouter;