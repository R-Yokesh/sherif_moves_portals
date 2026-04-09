import express from "express";
import { getStudentPayments } from "../../controllers/StudentController/studentPaymentsController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const StudentPaymentRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Student Payments
 *     description: Student payments management
 */

/**
 * @swagger
 * /api/student/payments:
 *   get:
 *     summary: Get student's payments
 *     tags: [Student Payments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           example: 2026-02-01
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           example: 2026-02-28
 *       - in: query
 *         name: payment_status
 *         schema:
 *           type: string
 *           example: paid
 *     responses:
 *       200:
 *         description: Student payments fetched successfully
 *       401:
 *         description: Unauthorized
 */

StudentPaymentRouter.get("/", protect, getStudentPayments);

export default StudentPaymentRouter;