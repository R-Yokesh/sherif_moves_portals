import express from "express";
// import { protect } from "../../middlewares/authMiddleware.js";
import {
    webGetBatches,
    webGetBatchById
} from "../../controllers/WebsiteController/batchListingController.js";

const WebsiteBatchRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Website Batch Management
 *     description: Public/Website facing batch operations
 */


/**
 * @swagger
 * /api/website/batches:
 *   get:
 *     summary: Get all active batches
 *     tags: [Website Batch Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: mode
 *         schema:
 *           type: string
 *           enum: [online, offline]
 *         required: false
 *         description: Filter batches by mode (online or offline)
 *     responses:
 *       200:
 *         description: Batches fetched successfully
 */
WebsiteBatchRouter.get("/", webGetBatches);

/**
 * @swagger
 * /api/website/batches/{id}:
 *   get:
 *     summary: Get batch by ID
 *     tags: [Website Batch Management]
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
 *         description: Batch fetched successfully
 */
WebsiteBatchRouter.get("/:id", webGetBatchById);



export default WebsiteBatchRouter;