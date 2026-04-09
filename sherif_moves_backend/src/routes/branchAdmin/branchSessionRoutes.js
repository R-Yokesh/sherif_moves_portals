import express from "express";
const router = express.Router();

import {
    branchGetSessions,
    branchRemoveSession,
    branchSaveBatchSessions,
    branchUpdateSession,
    branchBulkUpdateSessions,
    branchBulkDeleteSessions,
    branchGetAvailableTutorsForSession,
} from "../../controllers/BranchAdminController/branchSessionController.js";
import { protect }      from "../../middlewares/authMiddleware.js";
import { branchScope }  from "../../middlewares/branchScope.js";

/**
 * @swagger
 * tags:
 *   name: Branch Admin - Session Management
 *   description: |
 *     Full session CRUD for branch admins.
 */

// ─────────────────────────────────────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/branches/sessions/bulk-save:
 *   post:
 *     summary: Bulk create sessions for a batch
 *     tags: [Branch Admin - Session Management]
 *     description: |
 *       Create one or more sessions for a batch in a single request.
 *
 *       **Controller validations:**
 *       - `batch_id` and `sessions` are mandatory
 *       - Each session must include `session_date`, `start_time`, `end_time`
 *       - `start_time` must be before `end_time`
 *       - `video_id` required when `mode` is `online` or `pre_record`
 *       - `tutor_id` required for all modes except `pre_record`
 *
 *       **Model validations:**
 *       - Batch must belong to the authenticated branch
 *       - `total_sessions` batch cap is enforced
 *       - No time overlap between sessions in the same request (intra-request check)
 *       - No time overlap with existing batch sessions in the database
 *       - Tutor cannot be double-booked across batches on the same date and time
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [batch_id, sessions]
 *             properties:
 *               batch_id:
 *                 type: integer
 *                 example: 1
 *               sessions:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   $ref: '#/components/schemas/BranchSessionInput'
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
 *                   example: 3
 *       400:
 *         $ref: '#/components/responses/BranchSessionError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post("/bulk-save", protect, branchScope(4, 1), branchSaveBatchSessions);

// ─────────────────────────────────────────────────────────────────────────────
// READ
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/branches/sessions/list/{batchId}:
 *   get:
 *     summary: Get all active sessions for a batch
 *     tags: [Branch Admin - Session Management]
 *     description: |
 *       Returns all active sessions for the batch ordered by date ascending.
 *       The batch must belong to the authenticated branch.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: batchId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 1
 *     responses:
 *       200:
 *         description: Sessions retrieved successfully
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
 *                     $ref: '#/components/schemas/BranchSessionResponse'
 *       400:
 *         $ref: '#/components/responses/BranchSessionError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get("/list/:batchId", protect, branchScope(4, 1), branchGetSessions);

/**
 * @swagger
 * /api/branches/sessions/available-tutors:
 *   get:
 *     summary: Get available tutors for a session slot
 *     tags: [Branch Admin - Session Management]
 *     description: |
 *       Returns all active tutors belonging to this branch who are NOT already
 *       booked during the specified date and time window.
 *       Pass `exclude_session_id` when editing an existing session so its
 *       current tutor still appears in the available list.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: session_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         example: "2026-05-12"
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
 *         description: Session ID to exclude from conflict check (use when editing an existing session)
 *         example: 5
 *     responses:
 *       200:
 *         description: Available tutors returned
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
 *                         example: "Jane Smith"
 *       400:
 *         description: Missing required query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BranchSessionErrorResponse'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get("/available-tutors", protect, branchScope(4, 1), branchGetAvailableTutorsForSession);

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/branches/sessions/bulk-update:
 *   put:
 *     summary: Bulk update sessions (mixed update + insert)
 *     tags: [Branch Admin - Session Management]
 *     description: |
 *       Accepts a mixed array of session objects:
 *       - Sessions **with** an `id` → updated in place
 *       - Sessions **without** an `id` → treated as new and inserted
 *
 *       `batch_id` in the body is required only when the array contains new
 *       (no-id) sessions. `branch_id` is always taken from the token.
 *
 *       **Validations (per session):**
 *       - `start_time` must be before `end_time` (if both provided)
 *       - New sessions: `session_date`, `start_time`, `end_time` required
 *       - New sessions: `video_id` required for `online`/`pre_record` mode
 *       - New sessions: `tutor_id` required for non-`pre_record` modes
 *       - Existing sessions: all model-level guards apply (completed, past-date, conflicts, branch scope)
 *       - `total_sessions` limit checked before inserting new sessions
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [sessions]
 *             properties:
 *               batch_id:
 *                 type: integer
 *                 example: 1
 *                 description: Required only when sessions array contains new (no-id) entries
 *               sessions:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   oneOf:
 *                     - $ref: '#/components/schemas/BranchSessionUpdateExisting'
 *                     - $ref: '#/components/schemas/BranchSessionInput'
 *     responses:
 *       200:
 *         description: Sessions saved successfully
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
 *                   example: "Sessions saved successfully"
 *                 updated:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 3
 *                       affectedRows:
 *                         type: integer
 *                         example: 1
 *                 created:
 *                   type: object
 *                   properties:
 *                     insertedRows:
 *                       type: integer
 *                       example: 2
 *       400:
 *         $ref: '#/components/responses/BranchSessionError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.put("/bulk-update", protect, branchScope(4, 1), branchBulkUpdateSessions);

/**
 * @swagger
 * /api/branches/sessions/update/{id}:
 *   put:
 *     summary: Update a single session
 *     tags: [Branch Admin - Session Management]
 *     description: |
 *       Update one session.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 5
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BranchSessionUpdateExisting'
 *     responses:
 *       200:
 *         description: Session updated successfully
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
 *                   example: "Session updated successfully"
 *       400:
 *         $ref: '#/components/responses/BranchSessionError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.put("/update/:id", protect, branchScope(4, 1), branchUpdateSession);

// ─────────────────────────────────────────────────────────────────────────────
// DELETE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * /api/branches/sessions/bulk-delete:
 *   delete:
 *     summary: Soft delete multiple sessions
 *     tags: [Branch Admin - Session Management]
 *     description: |
 *       Soft-deletes (`is_active = 0`) each session ID in the array.
 *       All sessions must belong to the authenticated branch.
 *       Any completed or past-dated session in the list causes a 400 for the whole request.
 *     security:
 *       - bearerAuth: []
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
 *         description: Sessions deleted successfully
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
 *                   example: "Sessions deleted successfully"
 *                 results:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       affectedRows:
 *                         type: integer
 *                         example: 1
 *       400:
 *         $ref: '#/components/responses/BranchSessionError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.delete("/bulk-delete", protect, branchScope(4, 1), branchBulkDeleteSessions);

/**
 * @swagger
 * /api/branches/sessions/delete/{id}:
 *   delete:
 *     summary: Soft delete a single session
 *     tags: [Branch Admin - Session Management]
 *     description: |
 *       Soft-deletes one session. Session must belong to this branch,
 *       must not be completed, and must not be past-dated.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 5
 *     responses:
 *       200:
 *         description: Session deleted successfully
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
 *                   example: "Session deleted successfully"
 *       400:
 *         $ref: '#/components/responses/BranchSessionError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.delete("/delete/:id", protect, branchScope(4, 1), branchRemoveSession);

export default router;

// ─────────────────────────────────────────────────────────────────────────────
// SWAGGER SCHEMAS & RESPONSES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @swagger
 * components:
 *
 *   responses:
 *     BranchSessionError:
 *       description: Validation error, scheduling conflict, or access denied
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BranchSessionErrorResponse'
 *           examples:
 *             missingField:
 *               summary: Missing required field
 *               value:
 *                 success: false
 *                 message: "Session 1: session_date, start_time and end_time are required."
 *                 errorType: "VALIDATION_ERROR"
 *             sessionLimit:
 *               summary: Batch session cap exceeded
 *               value:
 *                 success: false
 *                 message: "Cannot add 3 session(s). Batch allows a maximum of 10 sessions and currently has 9."
 *                 errorType: "VALIDATION_ERROR"
 *             completed:
 *               summary: Session is completed
 *               value:
 *                 success: false
 *                 message: "Completed sessions cannot be edited."
 *                 errorType: "VALIDATION_ERROR"
 *             past:
 *               summary: Session is past-dated
 *               value:
 *                 success: false
 *                 message: "Session on 2026-03-01 is in the past and cannot be edited."
 *                 errorType: "VALIDATION_ERROR"
 *             accessDenied:
 *               summary: Batch or session not in this branch
 *               value:
 *                 success: false
 *                 message: "Access denied: Batch does not belong to your branch."
 *                 errorType: "VALIDATION_ERROR"
 *             batchConflict:
 *               summary: Time overlap in same batch
 *               value:
 *                 success: false
 *                 message: "Batch Conflict: A session already exists for Batch 1 on Monday during this time range (09:00–10:00)."
 *                 errorType: "SCHEDULING_CONFLICT"
 *             tutorConflict:
 *               summary: Tutor double-booked
 *               value:
 *                 success: false
 *                 message: "Tutor Conflict: This tutor is already assigned to another session on Monday during this time."
 *                 errorType: "SCHEDULING_CONFLICT"
 *             videoRequired:
 *               summary: video_id missing for online/pre_record
 *               value:
 *                 success: false
 *                 message: "Session 1: video_id is mandatory for mode \"online\"."
 *                 errorType: "VALIDATION_ERROR"
 *     ServerError:
 *       description: Unexpected server error
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               success:
 *                 type: boolean
 *                 example: false
 *               message:
 *                 type: string
 *                 example: "Internal server error."
 *
 *   schemas:
 *
 *     BranchSessionInput:
 *       type: object
 *       description: Schema for creating a new session (used in bulk-save and as new entries in bulk-update)
 *       required:
 *         - session_date
 *         - start_time
 *         - end_time
 *       properties:
 *         session_date:
 *           type: string
 *           format: date
 *           example: "2026-05-12"
 *           description: Date of the session (YYYY-MM-DD)
 *         start_time:
 *           type: string
 *           example: "09:00"
 *           pattern: '^\d{2}:\d{2}$'
 *           description: Session start time (HH:MM) — must be before end_time
 *         end_time:
 *           type: string
 *           example: "10:00"
 *           pattern: '^\d{2}:\d{2}$'
 *           description: Session end time (HH:MM)
 *         tutor_id:
 *           type: integer
 *           example: 5
 *           nullable: true
 *           description: Required for all modes except `pre_record`
 *         chapter:
 *           type: string
 *           example: "Mobility Basics"
 *           nullable: true
 *         mode:
 *           type: string
 *           enum: [online, offline, pre_record]
 *           example: "offline"
 *           description: |
 *             Session delivery mode:
 *             - `offline` — in-person session
 *             - `online` — live online session (requires video_id)
 *             - `pre_record` — pre-recorded content (requires video_id; tutor_id optional)
 *         video_id:
 *           type: integer
 *           example: 42
 *           nullable: true
 *           description: Required when mode is `online` or `pre_record`
 *         status:
 *           type: string
 *           enum: [scheduled, cancelled]
 *           default: scheduled
 *
 *     BranchSessionUpdateExisting:
 *       type: object
 *       description: |
 *         Schema for updating an existing session. Must include `id`.
 *         All other fields are optional — omitted fields retain current values.
 *       required:
 *         - id
 *       properties:
 *         id:
 *           type: integer
 *           example: 3
 *           description: ID of the session to update
 *         session_date:
 *           type: string
 *           format: date
 *           example: "2026-05-15"
 *           description: New date — must not be in the past
 *         start_time:
 *           type: string
 *           example: "10:00"
 *           pattern: '^\d{2}:\d{2}$'
 *         end_time:
 *           type: string
 *           example: "11:00"
 *           pattern: '^\d{2}:\d{2}$'
 *         tutor_id:
 *           type: integer
 *           example: 7
 *           nullable: true
 *           description: Pass null to remove tutor assignment
 *         chapter:
 *           type: string
 *           example: "Advanced Stretching"
 *           nullable: true
 *         mode:
 *           type: string
 *           enum: [online, offline, pre_record]
 *           example: "online"
 *           description: Changing to `online` or `pre_record` requires video_id to be present
 *         video_id:
 *           type: integer
 *           example: 55
 *           nullable: true
 *         status:
 *           type: string
 *           enum: [scheduled, cancelled]
 *           example: "scheduled"
 *           description: "`completed` is system-managed and cannot be set manually"
 *
 *     BranchSessionResponse:
 *       type: object
 *       description: Session record returned by list endpoint
 *       properties:
 *         id:
 *           type: integer
 *           example: 12
 *         batch_id:
 *           type: integer
 *           example: 1
 *         branch_id:
 *           type: integer
 *           example: 2
 *         session_date:
 *           type: string
 *           format: date
 *           example: "2026-05-12"
 *         day_of_week:
 *           type: string
 *           example: "Tuesday"
 *         start_time:
 *           type: string
 *           example: "09:00:00"
 *         end_time:
 *           type: string
 *           example: "10:00:00"
 *         chapter:
 *           type: string
 *           example: "Mobility Basics"
 *           nullable: true
 *         mode:
 *           type: string
 *           enum: [online, offline, pre_record]
 *           example: "offline"
 *         tutor_id:
 *           type: integer
 *           example: 5
 *           nullable: true
 *         tutor_name:
 *           type: string
 *           example: "John Doe"
 *           nullable: true
 *         video_id:
 *           type: integer
 *           example: 42
 *           nullable: true
 *         status:
 *           type: string
 *           enum: [scheduled, completed, cancelled]
 *           example: "scheduled"
 *         is_active:
 *           type: integer
 *           enum: [1]
 *           example: 1
 *           description: Always 1 in list results — inactive records are excluded by the query
 *
 *     BranchSessionErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Batch Conflict: A session already exists during this time range."
 *         errorType:
 *           type: string
 *           enum: [SCHEDULING_CONFLICT, VALIDATION_ERROR, SERVER_ERROR]
 *           description: |
 *             - `SCHEDULING_CONFLICT` — time overlap or tutor double-booking
 *             - `VALIDATION_ERROR` — missing fields, past/completed session, access denied, limit exceeded
 *             - `SERVER_ERROR` — unexpected server-side failure
 */