import express from "express";
import {
  createBranchAdmin,
  getAllBranchAdmins
} from "../../controllers/admin/branchAdminController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Admin - Branch Admin Management
 *   description: Admin management of Branch Administrators
 */

/**
 * @swagger
 * /api/admin/branch-admins/create:
 *   post:
 *     summary: Create Branch Admin (Admin Only)
 *     tags: [Admin - Branch Admin Management]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - full_name
 *               - email
 *               - password
 *               - branch_id
 *             properties:
 *               full_name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 example: john@branch.com
 *               password:
 *                 type: string
 *                 example: SecurePass@123
 *               branch_id:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Branch Admin created successfully
 *       400:
 *         description: Required fields missing or invalid branch
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied - Admin only
 *       409:
 *         description: Email already exists
 *       500:
 *         description: Internal server error
 */
router.post("/branch-admins/create", protect, branchScope(1), createBranchAdmin);

/**
 * @swagger
 * /api/admin/branch-admins/all:
 *   get:
 *     summary: Get All Branch Admins (Admin Only)
 *     tags: [Admin - Branch Admin Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all branch admins retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       full_name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       branch_id:
 *                         type: integer
 *                       branch_name:
 *                         type: string
 *                       location:
 *                         type: string
 *                       is_active:
 *                         type: integer
 *                       role_name:
 *                         type: string
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied - Admin only
 *       404:
 *         description: No branch admins found
 *       500:
 *         description: Internal server error
 */
router.get("/branch-admins/all", protect, branchScope(1,4), getAllBranchAdmins);

export default router;
