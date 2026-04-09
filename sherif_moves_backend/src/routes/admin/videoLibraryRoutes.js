import express from "express";
import upload from "../../middlewares/multer.js";
import { protect } from "../../middlewares/authMiddleware.js";

import {
  uploadVideo,
  getVideos,
  getVideoById,
  updateVideo,
  deleteVideo,
} from "../../controllers/admin/videoLibraryController.js";

const VideoLibraryRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Video Library Management
 *     description: Manage uploaded videos
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     VideoRequestBody:
 *       type: object
 *       properties:
 *         video_title:
 *           type: string
 *           example: "Introduction to Bharatanatyam"
 *         video_url:
 *           type: string
 *           example: "https://youtube.com/watch?v=xxxx"
 *         description:
 *           type: string
 *           example: "Basic steps explanation"
 *         duration:
 *           type: string
 *           example: "05:30"
 *         thumbnail:
 *           type: string
 *           format: binary
 */

/**
 * @swagger
 * /api/admin/video-library:
 *   get:
 *     summary: Get all active videos
 *     tags: [Video Library Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Videos fetched successfully
 */
VideoLibraryRouter.get("/", protect, getVideos);

/**
 * @swagger
 * /api/admin/video-library/{id}:
 *   get:
 *     summary: Get video by ID
 *     tags: [Video Library Management]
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
 *         description: Video fetched successfully
 *       404:
 *         description: Video not found
 */
VideoLibraryRouter.get("/:id", protect, getVideoById);

/**
 * @swagger
 * /api/admin/video-library:
 *   post:
 *     summary: Upload a new video
 *     tags: [Video Library Management]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/VideoRequestBody'
 *     responses:
 *       201:
 *         description: Video uploaded successfully
 */
VideoLibraryRouter.post("/", protect, upload.any(), uploadVideo);

/**
 * @swagger
 * /api/admin/video-library/{id}:
 *   put:
 *     summary: Update a video
 *     tags: [Video Library Management]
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
 *             $ref: '#/components/schemas/VideoRequestBody'
 *     responses:
 *       200:
 *         description: Video updated successfully
 *       404:
 *         description: Video not found
 */
VideoLibraryRouter.put("/:id", protect, upload.any(), updateVideo);

/**
 * @swagger
 * /api/admin/video-library/{id}:
 *   delete:
 *     summary: Delete a video
 *     tags: [Video Library Management]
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
 *       404:
 *         description: Video not found
 */
VideoLibraryRouter.delete("/:id", protect, deleteVideo);

export default VideoLibraryRouter;