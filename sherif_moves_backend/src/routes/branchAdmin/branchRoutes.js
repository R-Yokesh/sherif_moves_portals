import express from "express";
import {
  createBranch,
  getBranches,
  getBranch,
  updateBranch,
  deleteBranch
} from "../../controllers/BranchAdminController/branchController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";


const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Branches
 *   description: Branch management APIs
 */

/**
 * @swagger
 * /api/branches/create:
 *   post:
 *     summary: Create a new branch
 *     tags: [Branches]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - branch_name
 *               - location
 *               - contact_number
 *               - event_mode
 *             properties:
 *               branch_name:
 *                 type: string
 *                 example: Anna Nagar Branch
 *               location:
 *                 type: string
 *                 example: Chennai
 *               contact_number:
 *                 type: string
 *                 example: 9876543210
 *               event_mode:
 *                 type: string
 *                 enum: [offline, online, both]
 *     responses:
 *       201:
 *         description: Branch created successfully
 *       403:
 *         description: Access denied - Admin only
 *       500:
 *         description: Server error
 */
router.post("/create", protect, branchScope(1), createBranch);

/**
 * @swagger
 * /api/branches:
 *   get:
 *     summary: Get all branches
 *     tags: [Branches]
 *     responses:
 *       200:
 *         description: List of branches
 *       500:
 *         description: Server error
 */
router.get("/", protect, branchScope(4, 1), getBranches);

/**
 * @swagger
 * /api/branches/{id}:
 *   get:
 *     summary: Get branch by ID
 *     tags: [Branches]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Branch details
 *       404:
 *         description: Branch not found
 */
router.get("/:id", protect, branchScope(4, 1), getBranch);

/**
 * @swagger
 * /api/branches/{id}:
 *   put:
 *     summary: Update branch
 *     tags: [Branches]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               branch_name:
 *                 type: string
 *               location:
 *                 type: string
 *               contact_number:
 *                 type: string
 *               event_mode:
 *                 type: string
 *                 enum: [offline, online, both]
 *               is_active:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Branch updated successfully
 *       403:
 *         description: Access denied - Admin only
 *       404:
 *         description: Branch not found
 */
router.put("/:id", protect, branchScope(1), updateBranch);

/**
 * @swagger
 * /api/branches/{id}:
 *   delete:
 *     summary: Delete (deactivate) branch
 *     tags: [Branches]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Branch deleted successfully
 *       403:
 *         description: Access denied - Admin only
 *       404:
 *         description: Branch not found
 */
router.delete("/:id", protect, branchScope(1), deleteBranch);

export default router;
