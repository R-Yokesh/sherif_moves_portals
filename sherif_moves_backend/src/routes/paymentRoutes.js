// routes/paymentRoutes.js
import express from "express";
import { createOrder, verifyPayment } from "../controllers/paymentController.js";
import { getPaymentLogs } from "../controllers/paymentController.js";
import { cancelSubscription, createSubscription, getSubscriptionHistory, razorpayWebhook, verifySubscriptionPayment } from "../controllers/subscriptionController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Razorpay payment creation and verification
 */

/**
 * @swagger
 * /api/payment/create-order:
 *   post:
 *     summary: Create Razorpay payment order
 *     description: >
 *       Creates a Razorpay order by dynamically fetching batch fees.
 *       The order details are saved in the payment log table with status "created".
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_id
 *               - batch_id
 *               - created_by
 *             properties:
 *               student_id:
 *                 type: integer
 *                 example: 12
 *               batch_id:
 *                 type: integer
 *                 example: 5
 *               created_by:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Razorpay order created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 price:
 *                   type: number
 *                   example: 2500
 *                 order:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: order_Nk2Pq7JZsX
 *                     amount:
 *                       type: number
 *                       example: 250000
 *                     currency:
 *                       type: string
 *                       example: INR
 *                     receipt:
 *                       type: string
 *                       example: receipt_order_1700000000000
 *       404:
 *         description: Batch not found or inactive
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Batch not found
 *       500:
 *         description: Failed to create payment order
 */
router.post("/create-order", createOrder);

/**
 * @swagger
 * /api/payment/verify-payment:
 *   post:
 *     summary: Verify Razorpay payment
 *     description: >
 *       Verifies Razorpay payment signature using HMAC SHA256.
 *       Updates payment log status to "paid" on success.
 *     tags: [Payments]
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
 *                 example: order_Nk2Pq7JZsX
 *               razorpay_payment_id:
 *                 type: string
 *                 example: pay_Nk2R1aBCdE
 *               razorpay_signature:
 *                 type: string
 *                 example: 5d7c1b0a9e8f6a1234567890abcdef
 *               razorpay_response:
 *                 type: object
 *                 example:
 *                   entity: payment
 *                   status: captured
 *                   method: card
 *                   amount: 250000
 *     responses:
 *       200:
 *         description: Payment verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Payment verified successfully
 *       400:
 *         description: Payment verification failed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Payment verification failed
 *       500:
 *         description: Server error during verification
 */
router.post("/verify-payment", verifyPayment);

/**
 * @swagger
 * /api/payment/logs:
 *   get:
 *     summary: Get all payment logs with student, batch and branch details
 *     tags: [Payments]
 *     parameters:
 *       - in: query
 *         name: branch_id
 *         schema:
 *           type: integer
 *         description: Filter by branch id
 *       - in: query
 *         name: batch_id
 *         schema:
 *           type: integer
 *         description: Filter by batch id
 *       - in: query
 *         name: payment_status
 *         schema:
 *           type: string
 *         description: Filter by payment status (e.g. paid, pending)
 *     responses:
 *       200:
 *         description: List of payment logs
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
 *                       id: { type: integer }
 *                       student_id: { type: integer }
 *                       student_name: { type: string }
 *                       student_mobile: { type: string }
 *                       student_email: { type: string }
 *                       batch_id: { type: integer }
 *                       batch_name: { type: string }
 *                       batch_level: { type: string }
 *                       batch_fees: { type: number }
 *                       branch_name: { type: string }
 *                       price: { type: number }
 *                       payment_status: { type: string }
 *                       created_at: { type: string, format: date-time }
 *                       razorpay_order_id: { type: string }
 *                       razorpay_payment_id: { type: string }
 */
router.get("/logs", getPaymentLogs);


/**
 * @swagger
 * tags:
 *   name: Subscription
 *   description: Student subscription management
 */

/**
 * @swagger
 * /api/payment/create_subscription:
 *   post:
 *     tags: [Subscription]
 *     summary: Create Razorpay subscription for a student
 *     description: >
 *       Creates a Razorpay plan and subscription for a student based on batch and plan type.
 *       Stores subscription details in payment_logs table.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_id
 *               - batch_id
 *               - branch_id
 *               - plan_type
 *             properties:
 *               student_id:
 *                 type: integer
 *                 example: 22
 *               batch_id:
 *                 type: integer
 *                 example: 1
 *               branch_id:
 *                 type: integer
 *                 example: 3
 *               plan_type:
 *                 type: string
 *                 enum: [monthly, quarterly, annual]
 *                 example: monthly
 *     responses:
 *       200:
 *         description: Subscription created successfully
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               message: Create Subscription
 *               data:
 *                 subscription_id: sub_ABC123
 *                 razorpay_key: rzp_test_xxxxx
 *                 customer_name: John Doe
 *                 customer_email: john@example.com
 *                 customer_contact: 9876543210
 */
router.post("/create_subscription", createSubscription);

/**
 * @swagger
 * /api/payment/verify_subscription:
 *   post:
 *     tags: [Subscription]
 *     summary: Verify Razorpay subscription payment
 *     description: >
 *       Verifies Razorpay signature after checkout success.
 *       Updates payment_logs and master_students tables.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - razorpay_payment_id
 *               - razorpay_subscription_id
 *               - razorpay_signature
 *             properties:
 *               razorpay_payment_id:
 *                 type: string
 *                 example: pay_29QQoUBi66xm2f
 *               razorpay_subscription_id:
 *                 type: string
 *                 example: sub_29QQoUBi66xm2f
 *               razorpay_signature:
 *                 type: string
 *                 example: 5f4dcc3b5aa765d61d8327deb882cf99
 *     responses:
 *       200:
 *         description: Payment verified and updated
 */
router.post("/verify_subscription", verifySubscriptionPayment);

/**
 * @swagger
 * /api/payment/cancel_subscription:
 *   post:
 *     tags: [Subscription]
 *     summary: Cancel active subscription
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - subscription_id
 *             properties:
 *               subscription_id:
 *                 type: string
 *                 example: sub_29QQoUBi66xm2f
 *     responses:
 *       200:
 *         description: Subscription cancelled
 */
router.post("/cancel_subscription", cancelSubscription);

/**
 * @swagger
 * /api/payment/razorpay_webhook:
 *   post:
 *     tags: [Subscription]
 *     summary: Razorpay Webhook Endpoint
 *     description: >
 *       Receives Razorpay subscription events such as:
 *       - subscription.charged
 *       - subscription.cancelled
 *       - payment.failed
 *     responses:
 *       200:
 *         description: Webhook processed successfully
 */
router.post("/razorpay_webhook", express.raw({type:'application/json'}), razorpayWebhook);

/**
 * @swagger
 * /api/payment/subscription_history/{student_id}:
 *   get:
 *     tags: [Subscription]
 *     summary: Get student subscription history
 *     parameters:
 *       - in: path
 *         name: student_id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 22
 *     responses:
 *       200:
 *         description: List of billing history
 */
router.get("/subscription_history/:student_id", getSubscriptionHistory);

export default router;
