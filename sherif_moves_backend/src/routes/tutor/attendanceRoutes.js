import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import {
    getSessionStudentsForAttendance,
    listTutorSessions,
    submitSessionAttendance
} from "../../controllers/tutor/attendanceController.js";

const attendanceRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Tutor Attendance
 *   description: Tutor manual attendance management
 */

/**
 * @swagger
 * /api/tutor/attendance/sessions:
 *   get:
 *     summary: List all sessions for tutor attendance
 *     tags: [Tutor Attendance]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Sessions fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 12
 *                   session_date:
 *                     type: string
 *                     example: "2026-03-04"
 *                   start_time:
 *                     type: string
 *                     example: "10:00:00"
 *                   end_time:
 *                     type: string
 *                     example: "12:00:00"
 *                   status:
 *                     type: string
 *                     example: "ended"
 *                   batch_name:
 *                     type: string
 *                     example: "Batch A"
 *                   attendance_submitted:
 *                     type: integer
 *                     example: 1
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
attendanceRouter.get(
    "/sessions",
    protect,
    listTutorSessions
);

/**
 * @swagger
 * /api/tutor/attendance/session/{session_id}:
 *   get:
 *     summary: View student attendance for a particular session
 *     tags: [Tutor Attendance]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: session_id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 12
 *     responses:
 *       200:
 *         description: Session student attendance fetched
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 session:
 *                   type: object
 *                 students:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       student_id:
 *                         type: integer
 *                         example: 5
 *                       student_name:
 *                         type: string
 *                         example: "John Doe"
 *                       status:
 *                         type: string
 *                         example: "Present"
 *                       notes:
 *                         type: string
 *                         example: "Good participation"
 *       400:
 *         description: Auto attendance not generated
 *       404:
 *         description: Session not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
attendanceRouter.get(
    "/session/:session_id",
    protect,
    getSessionStudentsForAttendance
);

/**
 * @swagger
 * /api/tutor/attendance/session/{session_id}/submit:
 *   post:
 *     summary: Submit and finalize session attendance (One time only)
 *     tags: [Tutor Attendance]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: session_id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 12
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - students
 *             properties:
 *               students:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - student_id
 *                     - status
 *                   properties:
 *                     student_id:
 *                       type: integer
 *                       example: 5
 *                     status:
 *                       type: string
 *                       enum: [Present, Absent, Late]
 *                       example: Present
 *                     notes:
 *                       type: string
 *                       example: "Improved today"
 *     responses:
 *       200:
 *         description: Attendance submitted successfully
 *         content:
 *           application/json:
 *             example:
 *               message: "Attendance Submitted Successfully"
 *       400:
 *         description: Attendance already submitted or invalid input
 *       404:
 *         description: Session not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
attendanceRouter.post(
    "/session/:session_id/submit",
    protect,
    submitSessionAttendance
);

export default attendanceRouter;