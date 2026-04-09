import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";
import {
    createBatch,
    getBatches,
    getBatchById,
    updateBatch,
    deleteBatch,
    getBatchDropdownList,
    pauseBatchSchedule,
    resumeBatchSchedule,
    manualCronHit,
    getFrequencies,
    getLevels,
    getAvailableTutors
} from "../../controllers/admin/batchController.js";

const BatchRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Batch Management
 *     description: Monthly controlled batch & automatic session scheduling system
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
 *           example: true
 *         message:
 *           type: string
 *           example: Batch created successfully
 *         data:
 *           type: object
 *
 *     Batch:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 12
 *         branch_id:
 *           type: integer
 *           example: 1
 *         batch_name:
 *           type: string
 *           example: Morning Bharatanatyam
 *         level:
 *           type: string
 *           example: Beginner
 *         frequency:
 *           type: string
 *           example: Weekly 2 classes
 *         selected_days:
 *           type: array
 *           items:
 *             type: string
 *           example: ["Monday", "Wednesday"]
 *         mode:
 *           type: string
 *           example: online
 *         start_date:
 *           type: string
 *           format: date
 *           example: 2026-03-01
 *         end_date:
 *           type: string
 *           format: date
 *           example: 2026-06-30
 *         start_time:
 *           type: string
 *           example: 09:00:00
 *         end_time:
 *           type: string
 *           example: 10:30:00
 *         tutor_id:
 *           type: integer
 *           example: 5
 *         duration:
 *           type: string
 *           example: 01:30:00
 *         total_sessions:
 *           type: integer
 *           example: 10
 *           description: Maximum sessions generated per month
 *         class_limit:
 *           type: integer
 *           example: 20
 *         fees:
 *           type: number
 *           example: 5000
 *         description:
 *           type: string
 *           example: Beginner level dance batch
 *         is_schedule_active:
 *           type: boolean
 *           example: true
 *
 *     BatchRequestBody:
 *       type: object
 *       required:
 *         - branch_id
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
 *
 *         branch_id:
 *           type: integer
 *           example: 1
 *
 *         batch_name:
 *           type: string
 *           example: Morning Bharatanatyam
 *
 *         level:
 *           type: string
 *           example: Beginner
 *
 *         frequency:
 *           type: string
 *           enum:
 *             - Daily
 *             - Weekly
 *             - Weekly 2 classes
 *             - Weekly 3 classes
 *             - Weekends
 *           example: Weekly 2 classes
 *           description: Determines how sessions are generated weekly
 *
 *         selected_days:
 *           type: array
 *           description: Required if frequency is not Daily
 *           items:
 *             type: string
 *             enum:
 *               - Monday
 *               - Tuesday
 *               - Wednesday
 *               - Thursday
 *               - Friday
 *               - Saturday
 *               - Sunday
 *           example: ["Monday", "Wednesday"]
 *
 *         mode:
 *           type: string
 *           enum:
 *             - online
 *             - offline
 *             - pre_record
 *           example: online
 *
 *         start_date:
 *           type: string
 *           format: date
 *           example: 2026-03-01
 *           description: Overall batch start date
 *
 *         end_date:
 *           type: string
 *           format: date
 *           example: 2026-06-30
 *           description: Overall batch end date
 *
 *         start_time:
 *           type: string
 *           example: 09:00:00
 *
 *         end_time:
 *           type: string
 *           example: 10:30:00
 *
 *         tutor_id:
 *           type: integer
 *           example: 5
 *
 *         duration:
 *           type: string
 *           example: 01:30:00
 *
 *         total_sessions:
 *           type: integer
 *           example: 10
 *           description: Monthly session generation limit
 *
 *         class_limit:
 *           type: integer
 *           example: 20
 *
 *         fees:
 *           type: number
 *           example: 5000
 *
 *         description:
 *           type: string
 *           example: Beginner level dance batch
 *
 *         is_schedule_active:
 *           type: boolean
 *           example: true
 *           description: Controls automatic monthly session generation
 */

/**
 * @swagger
 * /api/admin/batches:
 *   get:
 *     summary: Get all active batches
 *     tags: [Batch Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Batches fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
BatchRouter.get("/", protect, branchScope(1, 4), getBatches);

/**
 * @swagger
 * /api/admin/batches/frequencies:
 *   get:
 *     summary: Get list of batch frequencies
 *     description: Returns a unique list of frequency values from master_batches table
 *     tags: [Batch Management]
 *     responses:
 *       200:
 *         description: Successfully fetched frequency list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example:
 *                     - Daily
 *                     - Weekly 2 classes
 *                     - Weekly 3 classes
 *                     - Weekends
 *       500:
 *         description: Server error
 */
BatchRouter.get("/frequencies", getFrequencies);


/**
 * @swagger
 * /api/admin/batches/levels:
 *   get:
 *     summary: Get list of batch levels
 *     description: Returns a unique list of level values from master_batches table
 *     tags: [Batch Management]
 *     responses:
 *       200:
 *         description: Successfully fetched level list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example:
 *                     - Daily
 *                     - Weekly 2 classes
 *                     - Weekly 3 classes
 *                     - Weekends
 *       500:
 *         description: Server error
 */
BatchRouter.get("/levels", getLevels);


/**
 * @swagger
 * /api/admin/batches/list:
 *   get:
 *     summary: Get batch dropdown list
 *     description: Returns minimal batch data for dropdown usage
 *     tags: [Batch Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List fetched successfully
 */
BatchRouter.get("/list", protect, branchScope(1, 4), getBatchDropdownList);

/**
 * @swagger
 * /api/admin/batches/{id}:
 *   get:
 *     summary: Get batch by ID
 *     tags: [Batch Management]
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
 *         description: Batch details fetched
 */
BatchRouter.get("/:id", protect, branchScope(1, 4), getBatchById);

/**
 * @swagger
 * /api/admin/batches:
 *   post:
 *     summary: Create batch
 *     description: Creates a batch and automatically generates sessions for current month
 *     tags: [Batch Management]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BatchRequestBody'
 *     responses:
 *       200:
 *         description: Batch created successfully
 */
BatchRouter.post("/", protect, branchScope(1, 4), createBatch);

/**
 * @swagger
 * /api/admin/batches/{id}:
 *   put:
 *     summary: Update batch
 *     description: Updates batch and regenerates schedule if configuration changes
 *     tags: [Batch Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BatchRequestBody'
 *     responses:
 *       200:
 *         description: Batch updated successfully
 */
BatchRouter.put("/:id", protect, branchScope(1, 4), updateBatch);

/**
 * @swagger
 * /api/admin/batches/{id}:
 *   delete:
 *     summary: Soft delete batch
 *     tags: [Batch Management]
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
 */
BatchRouter.delete("/:id", protect, branchScope(1, 4), deleteBatch);

/**
 * @swagger
 * /api/admin/batches/{id}/pause:
 *   patch:
 *     summary: Pause automatic session generation
 *     description: Stops further monthly session generation but keeps existing sessions
 *     tags: [Batch Management]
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
 *         description: Batch schedule paused successfully
 */
BatchRouter.patch("/:id/pause", protect, branchScope(1, 4), pauseBatchSchedule);

/**
 * @swagger
 * /api/admin/batches/{id}/resume:
 *   patch:
 *     summary: Resume automatic session generation
 *     description: Continues monthly session generation from current month
 *     tags: [Batch Management]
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
 *         description: Batch schedule resumed successfully
 */
BatchRouter.patch("/:id/resume", protect, branchScope(1, 4), resumeBatchSchedule);

/**
 * @swagger
 * /api/admin/batches/manual_cron:
 *   post:
 *     summary: Manually trigger monthly session generation
 *     description: Generates sessions for all active batches (Admin only)
 *     tags: [Batch Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Manual cron executed successfully
 */
BatchRouter.post("/manual_cron", protect, branchScope(1), manualCronHit);

/**
 * @swagger
 * /api/admin/batches/available_tutors:
 *   post:
 *     summary: Get available tutors based on schedule
 *     tags: [Batch Management]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               start_date:
 *                 type: string
 *                 example: "2026-03-20"
 *               end_date:
 *                 type: string
 *                 example: "2026-04-20"
 *               start_time:
 *                 type: string
 *                 example: "10:00:00"
 *               end_time:
 *                 type: string
 *                 example: "11:00:00"
 *               frequency:
 *                 type: string
 *                 example: "Custom"
 *               selected_days:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Monday", "Wednesday"]
 *               mode:
 *                 type: string
 *                 example: "online"
 *     responses:
 *       200:
 *         description: List of available tutors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                 message:
 *                   type: string
 */
BatchRouter.post("/available_tutors", protect, branchScope(1,4), getAvailableTutors);

export default BatchRouter;