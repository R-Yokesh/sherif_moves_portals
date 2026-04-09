import express from 'express';
import {
  startOnlineSession,
  pauseSession,
  resumeSession,
  stopSession,
  joinOnlineSession,
  getSessionAttendance,
  getMyAttendance,
  leaveOnlineSession,
  startSessionRecording,
  stopSessionRecording,
  handleAgoraWebhook
} from "../controllers/agoraController.js";
import { protect } from '../middlewares/authMiddleware.js';
import { branchScope } from '../middlewares/branchScope.js';


const classRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Online Session
 *   description: Agora Live Session & Attendance Management APIs
 */


/**
 * @swagger
 * /api/session/start:
 *   post:
 *     summary: Tutor starts live session
 *     description: Starts an online session and generates RTC & RTM tokens for tutor (host role).
 *     tags: [Online Session]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - session_id
 *             properties:
 *               session_id:
 *                 type: integer
 *                 example: 12
 *     responses:
 *       200:
 *         description: Session started successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 appId:
 *                   type: string
 *                 channelName:
 *                   type: string
 *                 rtcToken:
 *                   type: string
 *                 rtmToken:
 *                   type: string
 *                 uid:
 *                   type: integer
 *                 role:
 *                   type: string
 *       400:
 *         description: Session already live or invalid request
 *       404:
 *         description: Session not found
 */
classRouter.post('/start', protect, branchScope(2), startOnlineSession);

/**
 * @swagger
 * /api/session/pause:
 *   post:
 *     summary: Tutor pauses live session
 *     description: Changes session status to paused in both online_session_rooms and master_sessions.
 *     tags: [Online Session]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - session_id
 *             properties:
 *               session_id:
 *                 type: integer
 *                 example: 12
 *     responses:
 *       200:
 *         description: Session paused successfully
 */
classRouter.post('/pause', protect, branchScope(2), pauseSession);


/**
 * @swagger
 * /api/session/resume:
 *   post:
 *     summary: Tutor resumes paused session
 *     description: Changes session status back to live.
 *     tags: [Online Session]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - session_id
 *             properties:
 *               session_id:
 *                 type: integer
 *                 example: 12
 *     responses:
 *       200:
 *         description: Session resumed successfully
 */
classRouter.post('/resume', protect, branchScope(2), resumeSession);


/**
 * @swagger
 * /api/session/stop:
 *   post:
 *     summary: Tutor ends live session
 *     description: Ends session, updates master_sessions, generates attendance and marks students Present/Absent.
 *     tags: [Online Session]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - session_id
 *             properties:
 *               session_id:
 *                 type: integer
 *                 example: 12
 *     responses:
 *       200:
 *         description: Session ended and attendance generated
 *       400:
 *         description: Session not active
 */
classRouter.post('/stop', protect, branchScope(2), stopSession);


/**
 * @swagger
 * /api/session/join:
 *   post:
 *     summary: Student joins live session
 *     description: Generates RTC & RTM tokens for student (audience role) and logs join time.
 *     tags: [Online Session]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - session_id
 *             properties:
 *               session_id:
 *                 type: integer
 *                 example: 12
 *     responses:
 *       200:
 *         description: Token generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 appId:
 *                   type: string
 *                 channelName:
 *                   type: string
 *                 rtcToken:
 *                   type: string
 *                 rtmToken:
 *                   type: string
 *                 uid:
 *                   type: integer
 *                 role:
 *                   type: string
 *       400:
 *         description: Session not live
 */
classRouter.post('/join', protect, branchScope(3), joinOnlineSession);

/**
 * @swagger
 * /api/session/leave:
 *   post:
 *     summary: Student leaves live session
 *     tags: [Online Session]
 *     security:
 *       - BearerAuth: []
 */
classRouter.post('/leave', protect, branchScope(3), leaveOnlineSession);

/**
 * @swagger
 * /api/session/attendance/{session_id}:
 *   get:
 *     summary: Tutor views session attendance list
 *     description: Returns list of students with Present/Absent status for a specific session.
 *     tags: [Online Session]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: session_id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 12
 *     responses:
 *       200:
 *         description: Attendance list returned
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   student_name:
 *                     type: string
 *                   status:
 *                     type: string
 */
classRouter.get(
  '/attendance/:session_id',
  protect,
  branchScope(2),
  getSessionAttendance
);


/**
 * @swagger
 * /api/session/my_attendance:
 *   get:
 *     summary: Student views own attendance history
 *     description: Returns all sessions with attendance status for logged-in student.
 *     tags: [Online Session]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Student attendance history returned
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   session_date:
 *                     type: string
 *                     format: date
 *                   status:
 *                     type: string
 */
classRouter.get(
  '/my_attendance',
  protect,
  branchScope(3),
  getMyAttendance
);

/**
 * @swagger
 * /api/session/start_recording:
 *   post:
 *     summary: Start session recording
 *     tags: [Online Session - Recording]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             session_id: 1
 *     responses:
 *       200:
 *         description: Recording started
 */
classRouter.post("/start_recording", protect, branchScope(2), startSessionRecording);

/**
 * @swagger
 * /api/session/stop_recording:
 *   post:
 *     summary: Stop session recording
 *     tags: [Online Session - Recording]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             session_id: 1
 *     responses:
 *       200:
 *         description: Recording stopped
 */
classRouter.post("/stop_recording", protect, branchScope(2), stopSessionRecording);

// classRouter.post("/webhook", express.raw({ type: 'application/json' }), handleAgoraWebhook)
classRouter.post("/webhook", handleAgoraWebhook)

export default classRouter;