import express from "express";
import { getStudentDetails } from "../../controllers/tutor/tutorStudentController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const tutorStudentRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Tutor - Students
 *     description: Tutor student profile management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *
 *     StudentInfo:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 7
 *         student_name:
 *           type: string
 *           example: "Name A"
 *         gender:
 *           type: string
 *           enum: [Male, Female, Prefer not to say]
 *           example: "Male"
 *         mobile_no:
 *           type: string
 *           example: "+91 98765 65432"
 *         parental_number:
 *           type: string
 *           example: "+91 98765 00000"
 *         email:
 *           type: string
 *           example: "student@example.com"
 *         date_of_birth:
 *           type: string
 *           example: "2005-06-15"
 *         age:
 *           type: integer
 *           example: 19
 *         experience:
 *           type: string
 *           enum: [Beginner, Intermediate, Advanced]
 *           example: "Beginner"
 *         payment_status:
 *           type: string
 *           enum: [Paid, Pending]
 *           example: "Paid"
 *         batch_id:
 *           type: integer
 *           example: 3
 *         batch_name:
 *           type: string
 *           example: "Batch A"
 *         level:
 *           type: string
 *           example: "Beginner"
 *         total_sessions:
 *           type: integer
 *           example: 20
 *         attended_sessions:
 *           type: integer
 *           example: 16
 *         attendance_percentage:
 *           type: number
 *           example: 80
 *
 *     AssessmentHistoryItem:
 *       type: object
 *       properties:
 *         assessment_id:
 *           type: integer
 *           example: 1
 *         assessment_title:
 *           type: string
 *           example: "November Assessment"
 *         batch_name:
 *           type: string
 *           example: "Batch A"
 *         month:
 *           type: string
 *           example: "November"
 *         year:
 *           type: string
 *           example: "2025"
 *         date:
 *           type: string
 *           example: "08/11/2025"
 *         score_percentage:
 *           type: integer
 *           example: 80
 *         questions_summary:
 *           type: string
 *           example: "Rhythm accuracy | Footwork | Posture"
 *
 *     FeedbackLogItem:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 10
 *         batch_name:
 *           type: string
 *           example: "Batch A"
 *         date:
 *           type: string
 *           example: "08/11/2025"
 *         rating:
 *           type: string
 *           example: "5/5"
 *         comments:
 *           type: string
 *           example: "Comments A"
 *
 *     StudentProfileResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: "Student profile fetched successfully"
 *         data:
 *           type: object
 *           properties:
 *             student_info:
 *               $ref: '#/components/schemas/StudentInfo'
 *             assessment_history:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/AssessmentHistoryItem'
 *             feedback_log:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/FeedbackLogItem'
 */

/**
 * @swagger
 * /api/tutor/students/{student_id}:
 *   get:
 *     summary: Get student profile details
 *     description: >
 *       Returns the full student profile for the tutor's view — includes
 *       student info with attendance %, full assessment history (score per
 *       assessment), and feedback log (rating + comments per feedback entry).
 *       Only returns data for students assigned to the authenticated tutor.
 *     tags: [Tutor - Students]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: student_id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the student to view
 *         example: 7
 *     responses:
 *       200:
 *         description: Student profile fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentProfileResponse'
 *       400:
 *         description: student_id is required
 *       401:
 *         description: Unauthorized — invalid or missing token
 *       404:
 *         description: Student not found or not assigned to this tutor
 */
tutorStudentRouter.get("/:student_id", protect, getStudentDetails);

export default tutorStudentRouter;