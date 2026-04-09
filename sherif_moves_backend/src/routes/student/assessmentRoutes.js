import express from "express";
import {
    getStudentResults,
    getStudentResultDetail,
    getStudentSummary,
} from "../../controllers/StudentController/studentassessmentController.js";
import { protect, allowRoles } from "../../middlewares/authMiddleware.js";

const assessmentRouter = express.Router();

assessmentRouter.use(protect, allowRoles(3));

/**
 * @swagger
 * tags:
 *   name: Student Results
 *   description: Student-facing assessment results and progress
 */

// ─────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/student/results/summary:
 *   get:
 *     summary: Get overall progress summary
 *     description: >
 *       Returns aggregate stats across ALL completed assessments for the
 *       logged-in student — total assessments taken, overall average rating,
 *       and a per-batch breakdown. Useful for a dashboard or profile page.
 *     tags: [Student Results]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Summary returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_assessments:
 *                       type: integer
 *                       example: 4
 *                     total_batches:
 *                       type: integer
 *                       example: 2
 *                     total_questions_rated:
 *                       type: integer
 *                       example: 48
 *                     overall_avg_rating:
 *                       type: number
 *                       format: float
 *                       example: 3.75
 *                     last_assessment_date:
 *                       type: string
 *                       format: date-time
 *                     batch_breakdown:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           batch_id:   { type: integer, example: 12 }
 *                           batch_name: { type: string,  example: "Batch A" }
 *                           avg_rating: { type: number,  example: 3.9 }
 *                           count:      { type: integer, example: 24 }
 *       404:
 *         description: No assessment data found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
assessmentRouter.get("/summary", getStudentSummary);

// ─────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/student/results:
 *   get:
 *     summary: List all completed assessments
 *     description: >
 *       Returns one summary card per completed assessment for the logged-in
 *       student. Optionally filter by batch or a specific assessment.
 *     tags: [Student Results]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: batch_id
 *         schema:
 *           type: integer
 *         required: false
 *         description: Filter results to a specific batch
 *         example: 12
 *       - in: query
 *         name: assessment_id
 *         schema:
 *           type: integer
 *         required: false
 *         description: Filter results to a specific assessment
 *         example: 5
 *     responses:
 *       200:
 *         description: List of completed assessments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 3
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AssessmentResultSummary'
 *       404:
 *         description: No completed assessments found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
assessmentRouter.get("/", getStudentResults);

// ─────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/student/results/{assessment_id}:
 *   get:
 *     summary: Get detailed result for one assessment
 *     description: >
 *       Returns the full section → question → rating breakdown for a single
 *       assessment. If the student was re-assessed multiple times, all attempts
 *       are returned as separate entries in the `history` array (latest first).
 *     tags: [Student Results]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assessment_id
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID of the assessment to view
 *         example: 5
 *       - in: query
 *         name: batch_id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Batch context (required — a student can take the same assessment in different batches)
 *         example: 12
 *     responses:
 *       200:
 *         description: Detailed result returned
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 student_id:
 *                   type: integer
 *                   example: 7
 *                 batch_id:
 *                   type: integer
 *                   example: 12
 *                 batch_name:
 *                   type: string
 *                   example: "Batch A"
 *                 assessment_id:
 *                   type: integer
 *                   example: 5
 *                 assessment_title:
 *                   type: string
 *                   example: "Mid-term Evaluation"
 *                 total_attempts:
 *                   type: integer
 *                   example: 2
 *                 history:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AssessmentAttempt'
 *       400:
 *         description: batch_id query param is missing
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No result found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
assessmentRouter.get("/:assessment_id", getStudentResultDetail);

export default assessmentRouter;

// ─────────────────────────────────────────────────────────────
// Shared Swagger component schemas (add to your swagger config)
// ─────────────────────────────────────────────────────────────

/**
 * @swagger
 * components:
 *   schemas:
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "No completed assessments found"
 *
 *     AssessmentResultSummary:
 *       type: object
 *       properties:
 *         batch_id:               { type: integer, example: 12 }
 *         batch_name:             { type: string,  example: "Batch A" }
 *         assessment_id:          { type: integer, example: 5 }
 *         assessment_title:       { type: string,  example: "Mid-term Evaluation" }
 *         assessment_description: { type: string,  example: "End of module check" }
 *         total_questions:        { type: integer, example: 10 }
 *         avg_rating:             { type: number,  example: 3.80 }
 *         max_rating:             { type: number,  example: 5 }
 *         min_rating:             { type: number,  example: 2 }
 *         completed_at:           { type: string,  format: date-time }
 *         rated_by_name:          { type: string,  example: "Mr. Rahman" }
 *
 *     AssessmentAttempt:
 *       type: object
 *       properties:
 *         submitted_at:
 *           type: string
 *           format: date-time
 *         assessment_title:
 *           type: string
 *           example: "Mid-term Evaluation"
 *         assessment_description:
 *           type: string
 *         batch_name:
 *           type: string
 *           example: "Batch A"
 *         rated_by:
 *           type: string
 *           example: "Mr. Rahman"
 *         sections:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/AssessmentSection'
 *
 *     AssessmentSection:
 *       type: object
 *       properties:
 *         section_id:   { type: integer, example: 3 }
 *         section_name: { type: string,  example: "Communication" }
 *         avg_rating:   { type: number,  example: 4.0 }
 *         questions:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/AssessmentQuestion'
 *
 *     AssessmentQuestion:
 *       type: object
 *       properties:
 *         question_id:   { type: integer, example: 14 }
 *         question_text: { type: string,  example: "Speaks clearly and confidently" }
 *         rating:        { type: number,  example: 4 }
 */