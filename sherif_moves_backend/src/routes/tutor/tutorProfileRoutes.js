import express from "express";
import { getTutorProfile } from "../../controllers/tutor/tutorProfileController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const TutorProfileRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Tutor Profile
 *     description: Tutor profile management
 */

/**
 * @swagger
 * /api/tutor/profile:
 *   get:
 *     summary: Get logged-in tutor's profile
 *     tags: [Tutor Profile]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Tutor Profile Details fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               example:
 *                 success: true
 *                 action: "Tutor Profile Details"
 *                 message: "Tutor Profile Details fetched successfully"
 *                 profile_details:
 *                   basic_info:
 *                     id: 1
 *                     tutor_name: "Tutor A"
 *                     email: "tutora123@gmail.com"
 *                     contact_number: "+91 98765 65432"
 *                     is_active: 1
 *                     created_at: "2026-01-01T00:00:00.000Z"
 *                   availability:
 *                     start_date: "2025-12-10"
 *                     end_date: "2025-12-11"
 *                     accept_new_sessions: true
 *                     schedule:
 *                       - day_name: "Monday"
 *                         start_time: "11:00:00"
 *                         end_time: "12:00:00"
 *                         mode: "Online"
 *                   assigned_batches:
 *                     count: 6
 *                     batches:
 *                       - id: 1
 *                         batch_name: "Batch Name A"
 *                         total_sessions: 10
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tutor not found
 */

TutorProfileRouter.get("/", protect, getTutorProfile);

export default TutorProfileRouter;