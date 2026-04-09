import express from 'express';
import upload from '../../middlewares/multer.js';
import { protect } from '../../middlewares/authMiddleware.js';
import { updateProfile, getProfile } from '../../controllers/admin/profileController.js';

const router = express.Router();

/**
 * @swagger
 * /api/admin/profile:
 *   put:
 *     summary: Update profile (image, name, email) for authenticated user
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               profile_image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/', protect, upload.single('profile_image'), updateProfile);

/**
 * @swagger
 * /api/admin/profile:
 *   get:
 *     summary: Get profile for authenticated user
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved
 */
router.get('/', protect, getProfile);

export default router;
