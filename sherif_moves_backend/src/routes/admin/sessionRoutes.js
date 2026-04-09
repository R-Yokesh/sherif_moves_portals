import express from "express";
const router = express.Router();

import {
  getSessions,
  removeSession,
  saveBatchSessions,
  updateSession,
  bulkUpdateSessions,
  bulkDeleteSessions,
  getAvailableTutorsForSession,
} from "../../controllers/admin/sessionController.js";
import { protect } from "../../middlewares/authMiddleware.js";

/**
 * @swagger
 * tags:
 *   name: Admin - Batch Sessions
 *   description: Management of specific session dates for batches
 */

// ─────────────────────────────────────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/admin/sessions/bulk-save:
 *   post:
 *     summary: Bulk create multiple session dates for a batch
 *     tags: [Admin - Batch Sessions]
 *     description: |
 *       Create multiple sessions for a batch in a single request.
 *       Validates:
 *       - total_sessions limit is not exceeded
 *       - No sessions overlap within the same batch/date
 *       - No tutor is double-booked across batches
 *       - online/pre_record modes require video_id
 *       - tutor_id required for non-pre_record sessions
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [batch_id, branch_id, sessions]
 *             properties:
 *               batch_id:
 *                 type: integer
 *                 example: 1
 *               branch_id:
 *                 type: integer
 *                 example: 2
 *               sessions:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   $ref: '#/components/schemas/SessionDate'
 *     responses:
 *       201:
 *         description: Sessions created successfully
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
 *                   example: "Sessions stored successfully"
 *                 insertedRows:
 *                   type: integer
 *                   example: 2
 *       400:
 *         description: Validation or scheduling conflict
 *       500:
 *         description: Server error
 */
router.post("/bulk-save", protect, saveBatchSessions);

// ─────────────────────────────────────────────────────────────────────────────
// READ
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/admin/sessions/list/{batchId}:
 *   get:
 *     summary: Get all active session dates for a batch
 *     tags: [Admin - Batch Sessions]
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Sessions list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/SessionResponse'
 *       500:
 *         description: Server error
 */
router.get("/list/:batchId", protect, getSessions);

/**
 * @swagger
 * /api/admin/sessions/available-tutors:
 *   get:
 *     summary: Get tutors available for a specific date/time slot
 *     tags: [Admin - Batch Sessions]
 *     description: |
 *       Returns all active tutors who are NOT already booked during the
 *       specified date and time window. Pass `exclude_session_id` when
 *       editing an existing session so its current tutor is still listed.
 *     parameters:
 *       - in: query
 *         name: session_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-04-10"
 *       - in: query
 *         name: start_time
 *         required: true
 *         schema:
 *           type: string
 *         example: "09:00"
 *       - in: query
 *         name: end_time
 *         required: true
 *         schema:
 *           type: string
 *         example: "10:00"
 *       - in: query
 *         name: exclude_session_id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Session ID to exclude from conflict check (use when editing)
 *         example: 5
 *     responses:
 *       200:
 *         description: List of available tutors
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
 *                       id:
 *                         type: integer
 *                         example: 5
 *                       tutor_name:
 *                         type: string
 *                         example: "John Doe"
 *       400:
 *         description: Missing required query params
 *       500:
 *         description: Server error
 */
router.get("/available-tutors", protect, getAvailableTutorsForSession);

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/admin/sessions/bulk-update:
 *   put:
 *     summary: Bulk update multiple sessions (single Save from the UI)
 *     tags: [Admin - Batch Sessions]
 *     description: |
 *       Accepts an array of session objects. Each must include `id`.
 *       Completed sessions in the array will cause a 400 error.
 *       All conflict checks are applied per session.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [sessions, batch_id, branch_id]
 *             properties:
 *               batch_id:
 *                 type: integer
 *                 example: 10
 *               branch_id:
 *                 type: integer
 *                 example: 1
 *               sessions:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   allOf:
 *                     - $ref: '#/components/schemas/SessionDate'
 *                     - type: object
 *                       required: [id]
 *                       properties:
 *                         id:
 *                           type: integer
 *                           example: 3
 *     responses:
 *       200:
 *         description: All sessions updated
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
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       affectedRows:
 *                         type: integer
 *       400:
 *         description: Validation or conflict error
 *       500:
 *         description: Server error
 */
router.put("/bulk-update", protect, bulkUpdateSessions);

/**
 * @swagger
 * /api/admin/sessions/update/{id}:
 *   put:
 *     summary: Update a single session
 *     tags: [Admin - Batch Sessions]
 *     description: |
 *       Update one session. Completed sessions cannot be edited.
 *       Validates time conflicts for the batch and tutor.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SessionDate'
 *     responses:
 *       200:
 *         description: Session updated
 *       400:
 *         description: Validation / conflict / completed session error
 *       500:
 *         description: Server error
 */
router.put("/update/:id", protect, updateSession);

// ─────────────────────────────────────────────────────────────────────────────
// DELETE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/admin/sessions/bulk-delete:
 *   delete:
 *     summary: Soft delete multiple sessions
 *     tags: [Admin - Batch Sessions]
 *     description: |
 *       Soft-deletes (is_active=0) each session in the ids array.
 *       Any session with status="completed" will cause a 400 error for the whole batch.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [ids]
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 example: [1, 2, 3]
 *     responses:
 *       200:
 *         description: Sessions deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       affectedRows:
 *                         type: integer
 *       400:
 *         description: Completed session in list or missing user_id
 *       500:
 *         description: Server error
 */
router.delete("/bulk-delete", protect, bulkDeleteSessions);

/**
 * @swagger
 * /api/admin/sessions/delete/{id}:
 *   delete:
 *     summary: Soft delete a single session
 *     tags: [Admin - Batch Sessions]
 *     description: |
 *       Soft-delete one session. Completed sessions cannot be deleted.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Session deleted
 *       400:
 *         description: Completed session or missing user_id
 *       500:
 *         description: Server error
 */
router.delete("/delete/:id", protect, removeSession);

export default router;

// ─────────────────────────────────────────────────────────────────────────────
// SWAGGER SCHEMAS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * components:
 *   schemas:
 *     SessionDate:
 *       type: object
 *       required:
 *         - session_date
 *         - start_time
 *         - end_time
 *       properties:
 *         session_date:
 *           type: string
 *           format: date
 *           example: "2026-03-01"
 *         start_time:
 *           type: string
 *           example: "09:00"
 *           pattern: '^\d{2}:\d{2}$'
 *         end_time:
 *           type: string
 *           example: "10:00"
 *           pattern: '^\d{2}:\d{2}$'
 *         chapter:
 *           type: string
 *           example: "Mobility Basics"
 *         mode:
 *           type: string
 *           enum: [online, offline, pre_record]
 *           example: "offline"
 *         tutor_id:
 *           type: integer
 *           example: 5
 *           nullable: true
 *           description: Required for non-pre_record sessions
 *         video_id:
 *           type: integer
 *           example: 42
 *           nullable: true
 *           description: Required for online and pre_record modes
 *         status:
 *           type: string
 *           enum: [scheduled, completed, cancelled]
 *           default: scheduled
 *         updated_by:
 *           type: integer
 *           example: 10
 *     SessionResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         batch_id:
 *           type: integer
 *           example: 1
 *         branch_id:
 *           type: integer
 *           example: 2
 *         session_date:
 *           type: string
 *           format: date
 *           example: "2026-03-01"
 *         day_of_week:
 *           type: string
 *           example: "Sunday"
 *         start_time:
 *           type: string
 *           example: "09:00:00"
 *         end_time:
 *           type: string
 *           example: "10:00:00"
 *         chapter:
 *           type: string
 *           example: "Mobility Basics"
 *         mode:
 *           type: string
 *           enum: [online, offline, pre_record]
 *         tutor_id:
 *           type: integer
 *           nullable: true
 *         tutor_name:
 *           type: string
 *           example: "John Doe"
 *         video_id:
 *           type: integer
 *           nullable: true
 *         status:
 *           type: string
 *           example: "scheduled"
 *         is_active:
 *           type: integer
 *           enum: [0, 1]
 *           example: 1
 */