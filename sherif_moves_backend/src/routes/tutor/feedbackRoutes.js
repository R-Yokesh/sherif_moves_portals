// feedbackRouter.js
import express from "express";
import { createFeedback, getFeedbackList } from "../../controllers/tutor/feedbackController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const feedbackRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Feedback
 *     description: Student feedback management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateFeedbackRequest:
 *       type: object
 *       required:
 *         - student_id
 *         - batch_id
 *         - rating
 *       properties:
 *         student_id:
 *           type: integer
 *           example: 12
 *           description: ID of the student receiving feedback
 *         batch_id:
 *           type: integer
 *           example: 3
 *           description: Batch the student belongs to
 *         rating:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *           example: 4
 *           description: Rating from 1 to 5
 *         comments:
 *           type: string
 *           example: "Good progress this week."
 *           description: Optional feedback comments
 *
 *     CreateFeedbackResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Feedback created successfully
 *         data:
 *           type: object
 *           properties:
 *             feedback_id:
 *               type: integer
 *               example: 45
 *
 *     FeedbackItem:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 45
 *         batch_name:
 *           type: string
 *           example: "Batch A"
 *         date:
 *           type: string
 *           example: "28/03/2025"
 *         rating:
 *           type: string
 *           example: "4/5"
 *         comments:
 *           type: string
 *           example: "Good progress this week."
 *
 *     FeedbackListResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Feedback list fetched successfully
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/FeedbackItem'
 */

/**
 * @swagger
 * /api/tutor/feedback:
 *   post:
 *     summary: Create feedback for a student
 *     tags: [Feedback]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateFeedbackRequest'
 *     responses:
 *       201:
 *         description: Feedback created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CreateFeedbackResponse'
 *       400:
 *         description: Missing required fields
 *       401:
 *         description: Unauthorized
 */
feedbackRouter.post("/", protect, createFeedback);

/**
 * @swagger
 * /api/tutor/feedback/{student_id}:
 *   get:
 *     summary: Get feedback list for a student
 *     tags: [Feedback]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: student_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the student
 *         example: 12
 *     responses:
 *       200:
 *         description: Feedback list fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FeedbackListResponse'
 *       401:
 *         description: Unauthorized
 */
feedbackRouter.get("/:student_id", protect, getFeedbackList);

export default feedbackRouter;
