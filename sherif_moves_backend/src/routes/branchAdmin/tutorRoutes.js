import express from "express";
import { onboardTutor, getTutors, getTutorById, updateTutor, deleteTutor } from "../../controllers/BranchAdminController/branchTutorController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";

const BranchTutorRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Branch Admin - Tutor Management
 *     description: Branch Admin management of tutors for their branch
 */

/**
 * @swagger
 * /api/branches/tutors/onboard:
 *   post:
 *     summary: Onboard tutor for your branch (Password is auto-generated and emailed)
 *     tags: [Branch Admin - Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tutor_name
 *               - email
 *             properties:
 *               tutor_name:
 *                 type: string
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 example: "john.tutor@example.com"
 *               contact_number:
 *                 type: string
 *                 example: "9876543210"
 *               availability:
 *                 type: array
 *                 description: Array of tutor availability slots
 *                 items:
 *                   type: object
 *                   properties:
 *                     mode:
 *                       type: string
 *                       enum: [Online, Offline]
 *                       example: "Online"
 *                     availability_start_date:
 *                       type: string
 *                       format: date
 *                       example: "2026-02-01"
 *                     availability_end_date:
 *                       type: string
 *                       format: date
 *                       example: "2026-03-01"
 *                     day_name:
 *                       type: string
 *                       example: "Monday"
 *                     start_time:
 *                       type: string
 *                       example: "09:00"
 *                     end_time:
 *                       type: string
 *                       example: "11:00"
 *                     is_enabled:
 *                       type: boolean
 *                       example: true
 *     responses:
 *       201:
 *         description: Tutor onboarded successfully and credentials emailed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 action: { type: string, example: "Tutor Onboard" }
 *                 message: { type: string, example: "Tutor onboarded successfully and credentials emailed." }
 *                 data: 
 *                   type: object
 *                   properties:
 *                     tutor_id: { type: integer, example: 5 }
 *       400:
 *         description: Required fields missing (tutor_name or email)
 *       401:
 *         description: Unauthorized - Bearer token missing or invalid
 *       403:
 *         description: Access denied - Branch Admin only
 *       500:
 *         description: Internal Server Error
 */
BranchTutorRouter.post("/onboard", protect, branchScope(4), onboardTutor);

/**
 * @swagger
 * /api/branches/tutors:
 *   get:
 *     summary: Get all tutors for your branch
 *     tags: [Branch Admin - Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of tutors for the branch
 */
BranchTutorRouter.get("/", protect, branchScope(4), getTutors);

/**
 * @swagger
 * /api/branches/tutors/{id}:
 *   get:
 *     summary: Get tutor by ID (branch-scoped)
 *     tags: [Branch Admin - Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Tutor details fetched successfully
 *       401:
 *         description: Unauthorized - Bearer token missing or invalid
 *       403:
 *         description: Access denied - Branch Admin only
 *       404:
 *         description: Tutor not found
 *       500:
 *         description: Internal Server Error
 */
BranchTutorRouter.get("/:id", protect, branchScope(4), getTutorById);

/**
 * @swagger
 * /api/branches/tutors/{id}:
 *   put:
 *     summary: Update tutor (branch-scoped)
 *     tags: [Branch Admin - Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tutor_name: { type: string }
 *               email: { type: string }
 *               contact_number: { type: string }
 *     responses:
 *       200:
 *         description: Tutor updated successfully
 */
BranchTutorRouter.put("/:id", protect, branchScope(4), updateTutor);

/**
 * @swagger
 * /api/branches/tutors/{id}:
 *   delete:
 *     summary: Delete tutor (soft delete, branch-scoped)
 *     tags: [Branch Admin - Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Tutor deleted successfully
 */
BranchTutorRouter.delete("/:id", protect, branchScope(4), deleteTutor);

export default BranchTutorRouter;
