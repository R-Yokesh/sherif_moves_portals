import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import {
    getTutorSessions,
    getTutorSessionById
} from "../../controllers/tutor/sessionController.js";

const sessionRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Tutor - Sessions
 *   description: Tutor session management
 */

/**
 * @swagger
 * /api/tutor/sessions:
 *   post:
 *     summary: Get tutor sessions with filters
 *     tags: [Tutor - Sessions]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               from_date:
 *                 type: string
 *                 format: date
 *               to_date:
 *                 type: string
 *                 format: date
 *               type:
 *                 type: string
 *                 enum: [online, offline, pre_record]
 *               batch_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Sessions fetched successfully
 */
sessionRouter.post("/", protect, getTutorSessions);

/**
 * @swagger
 * /api/tutor/sessions/{batch_id}/{session_id}:
 *   get:
 *     summary: Get particular session details
 *     tags: [Tutor - Sessions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batch_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Batch ID
 *       - in: path
 *         name: session_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Session ID
 *     responses:
 *       200:
 *         description: Session fetched successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Session details fetched successfully
 *               data:
 *                 id: 10
 *                 session_date: "2026-03-02"
 *                 type: "online"
 *                 status: "completed"
 *                 batch_name: "Morning Batch"
 *                 level: "Beginner"
 *                 tutor_name: "John Doe"
 *                 student_count: 25
 *       404:
 *         description: Session not found
 */
sessionRouter.get("/:batch_id/:session_id", protect, getTutorSessionById);

export default sessionRouter;