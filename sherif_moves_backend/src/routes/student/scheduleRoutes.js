import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import { getStudentSchedule } from "../../controllers/StudentController/scheduleController.js";

const scheduleRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Student - Schedule
 *   description: Student monthly calendar schedule
 */

/**
 * @swagger
 * /api/student/schedule:
 *   post:
 *     summary: Get student monthly schedule
 *     tags: [Student - Schedule]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             month: 3
 *             year: 2026
 *     responses:
 *       200:
 *         description: Schedule fetched successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data:
 *                 month: 3
 *                 year: 2026
 *                 total_sessions: 4
 *                 sessions:
 *                   - session_id: 101
 *                     session_date: "2026-03-02"
 *                     start_time: "10:00:00"
 *                     end_time: "11:00:00"
 *                     mode: "online"
 *                     batch_name: "Karate Beginner"
 *                     tutor_name: "John"
 */
scheduleRouter.post("/", protect, getStudentSchedule);

export default scheduleRouter;