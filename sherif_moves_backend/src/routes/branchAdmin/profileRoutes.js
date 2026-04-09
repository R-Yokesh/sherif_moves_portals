import express from "express";
import {
  getProfile,
  updateProfile
} from "../../controllers/BranchAdminController/branchProfileController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";
import multer from "multer";
import path from "path";

const router = express.Router();

// Multer configuration for profile image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

/**
 * @swagger
 * tags:
 *   name: Branch Admin Profile
 *   description: Profile management for Branch Admins
 */

/**
 * @swagger
 * /api/branches/profile:
 *   get:
 *     summary: Get branch admin profile
 *     tags: [Branch Admin Profile]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Profile not found
 */
router.get("/", protect, branchScope(4), getProfile);

/**
 * @swagger
 * /api/branches/profile:
 *   put:
 *     summary: Update branch admin profile
 *     tags: [Branch Admin Profile]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               full_name:
 *                 type: string
 *               email:
 *                 type: string
 *               profile_image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Email already in use or bad request
 *       401:
 *         description: Unauthorized
 */
router.put("/", protect, branchScope(4), upload.single('profile_image'), updateProfile);

export default router;
