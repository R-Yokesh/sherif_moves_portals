import express from "express";
const batchRouter = express.Router();

import { protect } from "../../middlewares/authMiddleware.js";
import {
    getTutorBatches,
    getTutorBatchById,
    getBatchStudents,
    getBatchesWithStudents
} from "../../controllers/tutor/batchController.js";

/**
 * @swagger
 * tags:
 *   name: Tutor - Batches
 *   description: Tutor batch management
 */

/**
 * @swagger
 * /api/tutor/batches:
 *   post:
 *     summary: Get tutor batches (Filtered)
 *     tags: [Tutor - Batches]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           example:
 *             level: "Beginner"
 *             from_date: "2026-01-01"
 *             to_date: "2026-12-31"
 *             is_active: 1
 *     responses:
 *       200:
 *         description: Batches fetched successfully
 */
batchRouter.post("/", protect, getTutorBatches);

/**
 * @swagger
 * /api/tutor/batches/with-students:
 *   get:
 *     summary: Get all batches along with their student lists
 *     tags: [Tutor - Batches]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Batches and students fetched successfully
 *       401:
 *         description: Unauthorized
 */
batchRouter.get("/with-students", protect, getBatchesWithStudents);

/**
 * @swagger
 * /api/tutor/batches/{batch_id}:
 *   get:
 *     summary: Get single batch details with sessions
 *     tags: [Tutor - Batches]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batch_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Batch details fetched successfully
 *       404:
 *         description: Batch not found
 */
batchRouter.get("/:batch_id", protect, getTutorBatchById);

/**
 * @swagger
 * /api/tutor/batches/{batch_id}/students:
 *   get:
 *     summary: Get all students in a specific batch
 *     tags: [Tutor - Batches]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batch_id
 *         required: true
 *         schema:
 *           type: integer
 *           description: Batch ID
 *     responses:
 *       200:
 *         description: Students fetched successfully
 *       404:
 *         description: Batch not found
 *       401:
 *         description: Unauthorized
 */
batchRouter.get("/:batch_id/students", protect, getBatchStudents);

/**
 * @swagger
 * /api/tutor/batches/with-students:
 *   get:
 *     summary: Get all batches along with their student lists
 *     tags: [Tutor - Batches]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Batches and students fetched successfully
 *       401:
 *         description: Unauthorized
 */
batchRouter.get("/with-students", protect, getBatchesWithStudents);

export default batchRouter;