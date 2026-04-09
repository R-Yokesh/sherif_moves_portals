import express from "express";
import { getDashboardStats, getUpcomingSessions } from "../../controllers/admin/dashboardController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const DashboardRouter = express.Router();

/**
 * @swagger
 * /api/admin/dashboard/stats:
 *   get:
 *     summary: Get dashboard counts and total revenue
 *     tags: [Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_batches: { type: integer }
 *                     total_students: { type: integer }
 *                     total_tutors: { type: integer }
 *                     total_revenue: { type: number }
 */
DashboardRouter.get("/stats", getDashboardStats);


/**
 * @swagger
 * /api/admin/dashboard/upcoming:
 *   get:
 *     summary: Get all upcoming sessions
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of upcoming sessions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       session_id:
 *                         type: integer
 *                       batch_id:
 *                         type: integer
 *                       batch_name:
 *                         type: string
 *                       level:
 *                         type: string
 *                       batch_mode:
 *                         type: string
 *                       session_date:
 *                         type: string
 *                         format: date
 *                       day_of_week:
 *                         type: string
 *                       start_time:
 *                         type: string
 *                       end_time:
 *                         type: string
 *                       tutor_id:
 *                         type: integer
 *                       tutor_name:
 *                         type: string
 *                       status:
 *                         type: string
 */
DashboardRouter.get("/upcoming", getUpcomingSessions);


export default DashboardRouter;