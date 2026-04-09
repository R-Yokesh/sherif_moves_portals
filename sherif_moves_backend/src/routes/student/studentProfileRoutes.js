import express from "express";
import { getStudentProfile } from "../../controllers/StudentController/studentProfileController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const StudentProfileRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Student Profile
 *     description: Student profile management
 */

/**
 * @swagger
 * /api/student/profile:
 *   get:
 *     summary: Get logged-in student's profile
 *     tags: [Student Profile]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Student Profile Details fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               example:
 *                 success: true
 *                 action: "Student Profile Details"
 *                 message: "Student Profile Details fetched successfully"
 *                 profile_details:
 *                   id: 28
 *                   student_name: "User"
 *                   gender: "Male"
 *                   mobile_no: "1234567890"
 *                   email: "test@gmail.com"
 *                   batch_id: 3
 *                   branch_id: 1
 *                   payment_status: "Paid"
 *                   parental_number: "1234567890"
 *                   address: "tirupati"
 *                   how_did_you_find_us: "Whatsapp"
 *                   date_of_birth: "2002-03-05T00:00:00.000Z"
 *                   is_active: 1
 *                   created_at: "2026-02-24T13:09:52.000Z"
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */

StudentProfileRouter.get("/", protect, getStudentProfile);

export default StudentProfileRouter;