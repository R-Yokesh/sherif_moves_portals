import express from "express";
import {
  uploadVideo,
  getVideos,
  getVideoById,
  updateVideo,
  deleteVideo
} from "../../controllers/BranchAdminController/branchVideoLibraryController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";
import multer from "multer";
import path from "path";

const router = express.Router();

// Multer configuration for file uploads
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
 *   name: Branch Admin Video Library
 *   description: Video library management for Branch Admins
 */

/**
 * @swagger
 * /api/branches/video-library:
 *   post:
 *     summary: Upload video (Branch Admin)
 *     tags: [Branch Admin Video Library]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - video_title
 *               - video_url
 *             properties:
 *               video_title:
 *                 type: string
 *               video_url:
 *                 type: string
 *               description:
 *                 type: string
 *               duration:
 *                 type: integer
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Video uploaded successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 */
router.post("/", protect, branchScope(4), upload.array('thumbnail'), uploadVideo);

/**
 * @swagger
 * /api/branches/video-library:
 *   get:
 *     summary: Get all videos (Branch Admin)
 *     tags: [Branch Admin Video Library]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Videos retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 */
router.get("/", protect, branchScope(4), getVideos);

/**
 * @swagger
 * /api/branches/video-library/{id}:
 *   get:
 *     summary: Get video by ID (Branch Admin)
 *     tags: [Branch Admin Video Library]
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
 *         description: Video retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Video not found
 */
router.get("/:id", protect, branchScope(4), getVideoById);

/**
 * @swagger
 * /api/branches/video-library/{id}:
 *   put:
 *     summary: Update video (Branch Admin)
 *     tags: [Branch Admin Video Library]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               video_title:
 *                 type: string
 *               video_url:
 *                 type: string
 *               description:
 *                 type: string
 *               duration:
 *                 type: integer
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Video updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Video not found
 */
router.put("/:id", protect, branchScope(4), upload.array('thumbnail'), updateVideo);

/**
 * @swagger
 * /api/branches/video-library/{id}:
 *   delete:
 *     summary: Delete video (Branch Admin)
 *     tags: [Branch Admin Video Library]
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
 *         description: Video deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Video not found
 */
router.delete("/:id", protect, branchScope(4), deleteVideo);

export default router;
