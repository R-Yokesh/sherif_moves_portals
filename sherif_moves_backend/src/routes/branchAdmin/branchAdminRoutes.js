import express from "express";
import {
  branchAdminLogin,
  getBranchAdminProfile,
  getBranchAdminsInBranch
} from "../../controllers/BranchAdminController/branchAdminController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Branch Admin
 *   description: Branch Admin management APIs
 */

/**
 * @swagger
 * /api/branches/login:
 *   post:
 *     summary: Branch Admin Login
 *     tags: [Branch Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@branch.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 *       500:
 *         description: Internal server error
 */
router.post("/login", branchAdminLogin);

/**
 * @swagger
 * /api/branches/profile:
 *   get:
 *     summary: Get Own Branch Admin Profile (Branch Admin Only)
 *     tags: [Branch Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Branch admin profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     full_name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     branch_id:
 *                       type: integer
 *                     branch_name:
 *                       type: string
 *                     location:
 *                       type: string
 *                     is_active:
 *                       type: integer
 *                     role_name:
 *                       type: string
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied - Branch Admin only
 *       404:
 *         description: Branch Admin profile not found
 *       500:
 *         description: Internal server error
 */
router.get("/profile", protect, branchScope(4), getBranchAdminProfile);

// /**
//  * @swagger
//  * /api/branches/admins:
//  *   get:
//  *     summary: Get All Branch Admins in Your Branch (Branch Admin Only)
//  *     tags: [Branch Admin]
//  *     security:
//  *       - BearerAuth: []
//  *     responses:
//  *       200:
//  *         description: List of branch admins in your branch
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                 count:
//  *                   type: integer
//  *                 data:
//  *                   type: array
//  *                   items:
//  *                     type: object
//  *                     properties:
//  *                       id:
//  *                         type: integer
//  *                       full_name:
//  *                         type: string
//  *                       email:
//  *                         type: string
//  *                       branch_id:
//  *                         type: integer
//  *                       branch_name:
//  *                         type: string
//  *                       location:
//  *                         type: string
//  *                       is_active:
//  *                         type: integer
//  *                       role_name:
//  *                         type: string
//  *       401:
//  *         description: Unauthorized
//  *       403:
//  *         description: Access denied - Branch Admin only
//  *       404:
//  *         description: No branch admins found in your branch
//  *       500:
//  *         description: Internal server error
//  */
// router.get("/admins", protect, branchScope(4), getBranchAdminsInBranch);

export default router;
