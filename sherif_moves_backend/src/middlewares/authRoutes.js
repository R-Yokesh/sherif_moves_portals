import express from "express";
import { login, createAdmin, sendOTP, verifyOTP, changePassword } from "../controllers/authController.js";
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: Unified login and OTP management
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Unified Login for all roles
 *     description: |
 *       Login endpoint for all system users.
 *       **Role IDs:**
 *       - 1: Admin
 *       - 2: Tutor
 *       - 3: Student
 *       - 4: Branch Admin
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, role_id]
 *             properties:
 *               email: { type: string, example: "admin@gmail.com" }
 *               password: { type: string, example: "admin@123" }
 *               role_id: { type: integer, enum: [1, 2, 3, 4], example: 1 }
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", login);

/**
 * @swagger
 * /api/auth/send-otp:
 *   post:
 *     summary: Send OTP to Email or Mobile (Only One Required)
 *     tags: [Authentication]
 *     description: Provide either email OR mobile number. Do not send both.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 required: [email]
 *                 properties:
 *                   email:
 *                     type: string
 *                     example: student@example.com
 *               - type: object
 *                 required: [mobile_no]
 *                 properties:
 *                   mobile_no:
 *                     type: string
 *                     example: "9876543210"
 *           examples:
 *             emailOnly:
 *               summary: Send OTP to Email
 *               value:
 *                 email: student@example.com
 *             mobileOnly:
 *               summary: Send OTP to Mobile
 *               value:
 *                 mobile_no: "9876543210"
 */
router.post("/send-otp", sendOTP);

/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     summary: Verify Email OTP or Mobile OTP (Only One Required)
 *     tags: [Authentication]
 *     description: Provide either email + email_otp OR mobile_no + mobile_otp.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 required: [email, email_otp]
 *                 properties:
 *                   email:
 *                     type: string
 *                     example: student@example.com
 *                   email_otp:
 *                     type: string
 *                     example: "123456"
 *               - type: object
 *                 required: [mobile_no, mobile_otp]
 *                 properties:
 *                   mobile_no:
 *                     type: string
 *                     example: "9876543210"
 *                   mobile_otp:
 *                     type: string
 *                     example: "654321"
 *           examples:
 *             verifyEmail:
 *               summary: Verify Email OTP
 *               value:
 *                 email: student@example.com
 *                 email_otp: "123456"
 *             verifyMobile:
 *               summary: Verify Mobile OTP
 *               value:
 *                 mobile_no: "9876543210"
 *                 mobile_otp: "654321"
 */
router.post("/verify-otp", verifyOTP);

/**
 * @swagger
 * /api/auth/register/admin:
 *   post:
 *     summary: Super Admin can create another Admin
 *     tags: [Authentication]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string, example: "newadmin@gmail.com" }
 *               password: { type: string, example: "password123" }
 *     responses:
 *       201:
 *         description: Created
 */
router.post("/register/admin", protect, createAdmin);



/**
 * @swagger
 * /api/auth/change-password:
 *   post:
 *     summary: Change password for logged in user (Student or Tutor)
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               currentPassword: { type: string, example: "OldPass123" }
 *               newPassword: { type: string, example: "NewPass123" }
 *               confirmPassword: { type: string, example: "NewPass123" }
 *     responses:
 *       200:
 *         description: Password updated successfully
 */
router.post("/change-password", protect, changePassword);

export default router;