import express from "express";
import {
  createOrder,
  verifyPayment,
  getPaymentLogs,
  getPaymentLogById,
  getPaymentLogsByStudent
} from "../../controllers/BranchAdminController/branchPaymentController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Branch Admin Payments
 *   description: Payment management for Branch Admins
 */

/**
 * @swagger
 * /api/branches/payments/create-order:
 *   post:
 *     summary: Create payment order (Branch Admin)
 *     tags: [Branch Admin Payments]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_id
 *               - batch_id
 *             properties:
 *               student_id:
 *                 type: integer
 *               batch_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Order created successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Student or batch not in your branch
 */
router.post("/create-order", protect, branchScope(4), createOrder);

/**
 * @swagger
 * /api/branches/payments/verify-payment:
 *   post:
 *     summary: Verify payment (Branch Admin)
 *     tags: [Branch Admin Payments]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - razorpay_order_id
 *               - razorpay_payment_id
 *               - razorpay_signature
 *             properties:
 *               razorpay_order_id:
 *                 type: string
 *               razorpay_payment_id:
 *                 type: string
 *               razorpay_signature:
 *                 type: string
 *               razorpay_response:
 *                 type: object
 *     responses:
 *       200:
 *         description: Payment verified successfully
 *       400:
 *         description: Invalid signature
 *       401:
 *         description: Unauthorized
 */
router.post("/verify-payment", protect, branchScope(4), verifyPayment);

/**
 * @swagger
 * /api/branches/payments:
 *   get:
 *     summary: Get all payment logs (Branch Admin)
 *     tags: [Branch Admin Payments]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Payment logs retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 */
router.get("/", protect, branchScope(4), getPaymentLogs);

/**
 * @swagger
 * /api/branches/payments/{id}:
 *   get:
 *     summary: Get payment log by ID (Branch Admin)
 *     tags: [Branch Admin Payments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Payment log retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Payment log not found
 */
router.get("/:id", protect, branchScope(4), getPaymentLogById);

/**
 * @swagger
 * /api/branches/payments/student/{studentId}:
 *   get:
 *     summary: Get payment logs for student (Branch Admin)
 *     tags: [Branch Admin Payments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Student payment logs retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 */
router.get("/student/:studentId", protect, branchScope(4), getPaymentLogsByStudent);

export default router;
