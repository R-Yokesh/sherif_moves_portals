import express from "express";
const assessmentsRouter = express.Router();

import { protect } from "../../middlewares/authMiddleware.js";
import {
  getTutorBatches,
  getTutorBatchById,
  getAllTitle,
  submitRatings,
  viewRatedAssessmentsByStudent,
  saveAssessmentDraft,
  getDraftAssessments,
  getCompletedAssessments,
} from "../../controllers/tutor/assessmentController.js";

import { getDraftAssessmentDetails } from "../../models/tutor/assessmentModel.js";

/**
 * @swagger
 * tags:
 *   - name: Tutor - Assessments
 *     description: Tutor assessment management APIs
 */

/**
 * @swagger
 * /api/tutor/assessments/batches:
 *   get:
 *     summary: Get all tutor batches
 *     tags: [Tutor - Assessments]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Batches fetched successfully
 */
assessmentsRouter.get("/batches", protect, getTutorBatches);

/**
 * @swagger
 * /api/tutor/assessments/titles:
 *   get:
 *     summary: Get all assessment titles
 *     tags: [Tutor - Assessments]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Titles fetched successfully
 */
assessmentsRouter.get("/titles", protect, getAllTitle);

/**
 * @swagger
 * /api/tutor/assessments/ratings:
 *   post:
 *     summary: Submit ratings for a student
 *     tags: [Tutor - Assessments]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *     responses:
 *       201:
 *         description: Ratings submitted successfully
 */
assessmentsRouter.post("/ratings", protect, submitRatings);

/**
 * @swagger
 * /api/tutor/assessments/ratings/{student_id}:
 *   get:
 *     summary: Get ratings for a specific student
 *     tags: [Tutor - Assessments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: student_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: batch_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: assessment_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Ratings fetched successfully
 */
assessmentsRouter.get(
  "/ratings/:student_id",
  protect,
  viewRatedAssessmentsByStudent
);

/**
 * @swagger
 * /api/tutor/assessments/save-draft:
 *   post:
 *     summary: Save assessment draft
 *     tags: [Tutor - Assessments]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *     responses:
 *       200:
 *         description: Draft saved successfully
 */
assessmentsRouter.post("/save-draft", protect, saveAssessmentDraft);

/**
 * @swagger
 * /api/tutor/assessments/drafts:
 *   get:
 *     summary: Get draft assessments
 *     tags: [Tutor - Assessments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: batch_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: assessment_id
 *         schema:
 *           type: integer
 *       - in: query
 *         name: student_id
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Drafts fetched successfully
 */
assessmentsRouter.get("/drafts", protect, getDraftAssessments);

/**
 * @swagger
 * /api/tutor/assessments/drafts/details:
 *   get:
 *     summary: Get draft assessment full details
 *     tags: [Tutor - Assessments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: batch_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: assessment_id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: student_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Draft details fetched successfully
 */
assessmentsRouter.get(
  "/drafts/details",
  protect,
  getDraftAssessmentDetails
);
/**
 * @swagger
 * /api/tutor/assessments/completed:
 *   get:
 *     summary: Get completed assessments
 *     tags: [Tutor - Assessments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: batch_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filter by batch ID
 *
 *       - in: query
 *         name: assessment_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filter by assessment ID
 *
 *       - in: query
 *         name: student_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filter by student ID
 *
 *     responses:
 *       200:
 *         description: Completed assessments fetched successfully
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
 *                     type: object
 *                     properties:
 *                       batch_id:
 *                         type: integer
 *                       batch_name:
 *                         type: string
 *                       assessment_id:
 *                         type: integer
 *                       assessment_title:
 *                         type: string
 *                       student_id:
 *                         type: integer
 *                       student_name:
 *                         type: string
 *                       total_questions:
 *                         type: integer
 *                       avg_rating:
 *                         type: number
 *                         format: float
 *                       last_updated:
 *                         type: string
 *                         format: date-time
 *
 *       401:
 *         description: Unauthorized
 *
 *       404:
 *         description: No completed assessments found
 */
assessmentsRouter.get("/completed", protect, getCompletedAssessments);

/**
 * @swagger
 * /api/tutor/assessments/batches/{batch_id}:
 *   get:
 *     summary: Get single batch details with sessions
 *     tags: [Tutor - Assessments]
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

// ✅ ALWAYS KEEP THIS LAST
assessmentsRouter.get("/:batch_id", protect, getTutorBatchById);

export default assessmentsRouter;