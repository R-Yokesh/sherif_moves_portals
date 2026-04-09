import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";
import { getBranchDashboard } from "../../controllers/BranchAdminController/branchDashboardController.js";

const DashboardRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Branch Admin - Dashboard
 *   description: Branch Admin dashboard statistics
 */

/**
 * @swagger
 * /api/branches/dashboard:
 *   get:
 *     summary: Get branch dashboard statistics
 *     tags: [Branch Admin - Dashboard]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Branch dashboard fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 action: { type: string, example: "Branch Dashboard" }
 *                 message: { type: string, example: "Branch dashboard fetched successfully" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_batches: { type: integer, example: 5 }
 *                     total_students: { type: integer, example: 45 }
 *                     total_tutors: { type: integer, example: 8 }
 *                     total_revenue: { type: number, example: 450000 }
 *                     total_branch_admins: { type: integer, example: 2 }
 *                     total_sessions: { type: integer, example: 120 }
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied - Branch Admin only
 *       500:
 *         description: Internal server error
 */
DashboardRouter.get("/", protect, branchScope(4), getBranchDashboard);

export default DashboardRouter;
