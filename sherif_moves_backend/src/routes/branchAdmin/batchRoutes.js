import express from "express";
import {
  createBatch,
  getBatches,
  getBatchById,
  updateBatch,
  deleteBatch,
  getBatchDropdownList,
  getStudentsInBatch,
  getAvailableStudents,
  pauseBatchSchedule,
  resumeBatchSchedule,
} from "../../controllers/BranchAdminController/branchBatchController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Branch Admin Batch Management
 *     description: Branch-level batch & automatic session scheduling system
 */

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 *   schemas:
 *
 *     ApiResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         message:
 *           type: string
 *         data:
 *           type: object
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: Something went wrong
 *
 *     BranchBatch:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         branch_id:
 *           type: integer
 *         batch_name:
 *           type: string
 *         level:
 *           type: string
 *         frequency:
 *           type: string
 *           enum: [Daily, Weekly, Weekly 2 classes, Weekly 3 classes, Weekends]
 *         selected_days:
 *           type: array
 *           items:
 *             type: string
 *             enum: [Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday]
 *         mode:
 *           type: string
 *           enum: [online, offline, pre_record]
 *         start_date:
 *           type: string
 *           format: date
 *         end_date:
 *           type: string
 *           format: date
 *         start_time:
 *           type: string
 *           example: 17:00:00
 *         end_time:
 *           type: string
 *           example: 18:30:00
 *         tutor_id:
 *           type: integer
 *         duration:
 *           type: string
 *           example: 01:30:00
 *         total_sessions:
 *           type: integer
 *         class_limit:
 *           type: integer
 *         fees:
 *           type: number
 *         description:
 *           type: string
 *         is_schedule_active:
 *           type: boolean
 *
 *     BranchBatchRequest:
 *       type: object
 *       required:
 *         - batch_name
 *         - frequency
 *         - mode
 *         - start_date
 *         - end_date
 *         - start_time
 *         - end_time
 *         - total_sessions
 *         - fees
 *       properties:
 *         batch_name:
 *           type: string
 *         level:
 *           type: string
 *         frequency:
 *           type: string
 *           enum: [Daily, Weekly, Weekly 2 classes, Weekly 3 classes, Weekends]
 *         selected_days:
 *           type: array
 *           description: Required if frequency is not Daily
 *           items:
 *             type: string
 *             enum: [Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday]
 *         mode:
 *           type: string
 *           enum: [online, offline, pre_record]
 *         start_date:
 *           type: string
 *           format: date
 *         end_date:
 *           type: string
 *           format: date
 *         start_time:
 *           type: string
 *         end_time:
 *           type: string
 *         tutor_id:
 *           type: integer
 *         duration:
 *           type: string
 *         total_sessions:
 *           type: integer
 *         class_limit:
 *           type: integer
 *         fees:
 *           type: number
 *         description:
 *           type: string
 *         is_schedule_active:
 *           type: boolean
 */

/**
 * @swagger
 * /api/branches/batches:
 *   post:
 *     summary: Create batch (Branch Admin)
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BranchBatchRequest'
 *     responses:
 *       201:
 *         description: Batch created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Related data not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 */
router.post("/", protect, branchScope(4), createBatch);

/**
 * @swagger
 * /api/branches/batches:
 *   get:
 *     summary: Get all active batches
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Batches retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get("/", protect, branchScope(4), getBatches);

/**
 * @swagger
 * /api/branches/batches/dropdown:
 *   get:
 *     summary: Get batch dropdown list
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dropdown list retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get("/dropdown", protect, branchScope(4), getBatchDropdownList);

/**
 * @swagger
 * /api/branches/batches/available-students:
 *   get:
 *     summary: Get available students for enrollment
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: excludeBatchId
 *         required: false
 *         schema:
 *           type: integer
 *         description: Batch ID to exclude
 *     responses:
 *       200:
 *         description: Available students retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get("/available-students", protect, branchScope(4), getAvailableStudents);

/**
 * @swagger
 * /api/branches/batches/{id}:
 *   get:
 *     summary: Get batch by ID
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Batch retrieved successfully
 *       404:
 *         description: Batch not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", protect, branchScope(4), getBatchById);

/**
 * @swagger
 * /api/branches/batches/{id}/students:
 *   get:
 *     summary: Get students in batch
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Students retrieved successfully
 *       404:
 *         description: Batch not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id/students", protect, branchScope(4), getStudentsInBatch);

/**
 * @swagger
 * /api/branches/batches/{id}:
 *   put:
 *     summary: Update batch
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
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
 *             $ref: '#/components/schemas/BranchBatchRequest'
 *     responses:
 *       200:
 *         description: Batch updated successfully
 *       404:
 *         description: Batch not found
 *       500:
 *         description: Internal server error
 */
router.put("/:id", protect, branchScope(4), updateBatch);

/**
 * @swagger
 * /api/branches/batches/{id}:
 *   delete:
 *     summary: Soft delete batch
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Batch deleted successfully
 *       404:
 *         description: Batch not found
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", protect, branchScope(4), deleteBatch);

/**
 * @swagger
 * /api/branches/batches/{id}/pause:
 *   patch:
 *     summary: Pause automatic session generation
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Batch paused successfully
 *       404:
 *         description: Batch not found
 *       500:
 *         description: Internal server error
 */
router.patch("/:id/pause", protect, branchScope(4), pauseBatchSchedule);

/**
 * @swagger
 * /api/branches/batches/{id}/resume:
 *   patch:
 *     summary: Resume automatic session generation
 *     tags: [Branch Admin Batch Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Batch resumed successfully
 *       404:
 *         description: Batch not found
 *       500:
 *         description: Internal server error
 */
router.patch("/:id/resume", protect, branchScope(4), resumeBatchSchedule);

export default router;