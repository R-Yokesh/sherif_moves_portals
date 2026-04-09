import dotenv from 'dotenv';
import db from '../config/db.js';
import { generateRtcToken, generateRtmToken } from '../helper/agoraHelper.js';
import { SESSION_CONSTANTS } from '../config/constants.js';
import logger from '../utils/logger.js';
import { startRecording, stopRecording } from '../helper/recordingHelper.js';
import crypto from 'crypto';

dotenv.config();

/* ──────────────────────────────────────────────────────────
   TIME HELPERS
   ────────────────────────────────────────────────────────── */
const getNow           = () => new Date();
const toMySQLDateTime  = (date = new Date()) => date.toISOString().slice(0, 19).replace('T', ' ');
const buildSessionTime = (date, time) => new Date(`${date}T${time}+05:30`);
const getDateOnly      = (date) => new Date(date).toISOString().split('T')[0];

/* ──────────────────────────────────────────────────────────
   SOCKET HELPER — notify students session has ended
   ────────────────────────────────────────────────────────── */
const emitSessionEnded = (req, session_id, channelName) => {
    try {
        const io = req.app.get('io');
        if (!io) { logger.warn('Socket.IO not found on app'); return; }
        io.to(`session_${session_id}`).emit('session_ended', {
            session_id,
            channelName,
            message: 'The tutor has ended the session'
        });
    } catch (e) {
        logger.warn(`emitSessionEnded failed: ${e.message}`);
    }
};

/* ──────────────────────────────────────────────────────────
   WEBHOOK LOG HELPER
   Inserts one row into webhook_logs; never throws.
   ────────────────────────────────────────────────────────── */
const logWebhook = async ({
    source,
    eventType,
    channelName = null,
    referenceId = null,
    payload,
    status = 'received',
    errorMessage = null,
    ipAddress = null
}) => {
    try {
        await db.query(
            `INSERT INTO webhook_logs
             (source, event_type, channel_name, reference_id,
              payload, status, error_message, ip_address)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                source,
                String(eventType),
                channelName,
                referenceId,
                JSON.stringify(payload),
                status,
                errorMessage,
                ipAddress
            ]
        );
    } catch (e) {
        logger.warn(`logWebhook insert failed: ${e.message}`);
    }
};

/* ══════════════════════════════════════════════════════════
   TUTOR — START SESSION
   ══════════════════════════════════════════════════════════ */
export const startOnlineSession = async (req, res) => {
    let conn;
    let tutor_id, session_id;

    try {
        tutor_id   = req.user.id;
        session_id = req.body.session_id;

        if (!session_id) {
            return res.status(400).json({ message: 'session_id is required' });
        }

        const [session] = await db.query(
            `SELECT s.*, b.class_limit
             FROM master_sessions s
             JOIN master_batches b ON s.batch_id = b.id
             WHERE s.id = ? AND s.tutor_id = ?`,
            [session_id, tutor_id]
        );

        if (!session.length) {
            return res.status(404).json({ message: 'Session not found or not assigned to you' });
        }

        const sessionData = session[0];

        if (sessionData.mode !== 'online') {
            return res.status(400).json({ message: 'This is not an online session' });
        }

        const now            = getNow();
        const sessionDateStr = getDateOnly(sessionData.session_date);
        const todayStr       = getDateOnly(now);

        if (sessionDateStr !== todayStr) {
            return res.status(400).json({ message: 'Session can only be started on its scheduled date' });
        }

        const startTime  = buildSessionTime(sessionDateStr, sessionData.start_time);
        const endTime    = buildSessionTime(sessionDateStr, sessionData.end_time);
        const earlyStart = new Date(startTime.getTime() - SESSION_CONSTANTS.EARLY_START_MINUTES * 60000);

        if (now < earlyStart) {
            return res.status(400).json({
                message: `Can start only ${SESSION_CONSTANTS.EARLY_START_MINUTES} minutes before scheduled time`
            });
        }

        if (now > endTime) {
            return res.status(400).json({ message: 'Session time has already ended' });
        }

        conn = await db.getConnection();
        await conn.beginTransaction();

        const nowStr = toMySQLDateTime(now);

        const [existingRoom] = await conn.query(
            `SELECT * FROM online_session_rooms
             WHERE session_id = ? AND tutor_id = ? AND status IN ('Live','Paused')
             ORDER BY id DESC LIMIT 1 FOR UPDATE`,
            [session_id, tutor_id]
        );

        let channelName;

        if (existingRoom.length) {
            channelName = existingRoom[0].channel_name;
        } else {
            channelName = `session_${session_id}_${Date.now()}`;

            await conn.query(
                `INSERT INTO online_session_rooms
                 (session_id, channel_name, tutor_id, status, started_at)
                 VALUES (?, ?, ?, 'Live', ?)`,
                [session_id, channelName, tutor_id, nowStr]
            );

            await conn.query(
                `UPDATE master_sessions SET status = 'live' WHERE id = ?`,
                [session_id]
            );
        }

        await conn.commit();

        const [tutorData] = await db.query(
            `SELECT tutor_name, email FROM master_tutors WHERE id = ?`,
            [tutor_id]
        );

        const rtcToken = generateRtcToken({ channelName, uid: String(tutor_id), role: 'host' });
        const rtmToken = generateRtmToken({ uid: String(tutor_id) });

        return res.json({
            appId: process.env.AGORA_APP_ID,
            channelName,
            rtcToken,
            rtmToken,
            uid:  tutor_id,
            role: 'host',
            tutorInfo: {
                tutor_id,
                tutor_name: tutorData[0]?.tutor_name || 'Tutor',
                email:      tutorData[0]?.email      || ''
            }
        });

    } catch (err) {
        if (conn) await conn.rollback();
        logger.error(`startOnlineSession error: ${err.message}`, { tutor_id, session_id });
        return res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (conn) conn.release();
    }
};

/* ══════════════════════════════════════════════════════════
   STUDENT — JOIN SESSION
   ══════════════════════════════════════════════════════════ */
export const joinOnlineSession = async (req, res) => {
    let conn;
    let student_id, session_id;

    try {
        student_id = req.user.id;
        session_id = req.body.session_id;

        if (!session_id) {
            return res.status(400).json({ message: 'session_id required' });
        }

        conn = await db.getConnection();
        await conn.beginTransaction();

        const [sessionRows] = await conn.query(
            `SELECT s.*, r.id as room_id, r.channel_name,
                    b.class_limit,
                    ms.student_name, ms.email, ms.batch_id as student_batch_id,
                    mt.id as tutor_id, mt.tutor_name, mt.email as tutor_email
             FROM master_sessions s
             JOIN online_session_rooms r ON s.id = r.session_id
             JOIN master_batches b ON s.batch_id = b.id
             JOIN master_students ms ON ms.id = ?
             JOIN master_tutors mt ON s.tutor_id = mt.id
             WHERE s.id = ? AND r.status = 'Live'
             ORDER BY r.id DESC LIMIT 1 FOR UPDATE`,
            [student_id, session_id]
        );

        if (!sessionRows.length) {
            await conn.rollback();
            return res.status(400).json({ message: 'No live session found or you are not enrolled' });
        }

        const sessionData = sessionRows[0];

        if (sessionData.student_batch_id !== sessionData.batch_id) {
            await conn.rollback();
            return res.status(403).json({ message: 'You are not enrolled in this batch' });
        }

        if (sessionData.mode !== 'online') {
            await conn.rollback();
            return res.status(400).json({ message: 'This is not an online session' });
        }

        const now            = getNow();
        const sessionDateStr = getDateOnly(sessionData.session_date);
        const todayStr       = getDateOnly(now);

        if (sessionDateStr !== todayStr) {
            await conn.rollback();
            return res.status(400).json({ message: 'Can only join on scheduled date' });
        }

        const startTime = buildSessionTime(sessionDateStr, sessionData.start_time);
        const endTime   = buildSessionTime(sessionDateStr, sessionData.end_time);
        const earlyJoin = new Date(startTime.getTime() - SESSION_CONSTANTS.EARLY_JOIN_MINUTES * 60000);

        if (now < earlyJoin) {
            await conn.rollback();
            return res.status(400).json({ message: 'Too early to join the session' });
        }

        if (now > endTime) {
            await conn.rollback();
            return res.status(400).json({ message: 'Session has already ended' });
        }

        const nowStr = toMySQLDateTime(now);

        // Close any dangling open log (reconnect case)
        await conn.query(`
            UPDATE online_session_logs
            SET leave_time       = ?,
                duration_seconds = TIMESTAMPDIFF(SECOND, join_time, ?)
            WHERE session_id = ? AND student_id = ? AND leave_time IS NULL
        `, [nowStr, nowStr, session_id, student_id]);

        const [prevJoins] = await conn.query(
            `SELECT COUNT(*) as cnt FROM online_session_logs
             WHERE session_id = ? AND student_id = ?`,
            [session_id, student_id]
        );

        const rejoinCount = prevJoins[0].cnt;

        if (rejoinCount >= SESSION_CONSTANTS.REJOIN_LIMIT) {
            await conn.rollback();
            return res.status(403).json({
                message: `Rejoin limit exceeded (${rejoinCount}/${SESSION_CONSTANTS.REJOIN_LIMIT})`
            });
        }

        const [activeCount] = await conn.query(
            `SELECT COUNT(*) as total FROM online_session_logs
             WHERE session_id = ? AND leave_time IS NULL FOR UPDATE`,
            [session_id]
        );

        if (activeCount[0].total >= sessionData.class_limit) {
            await conn.rollback();
            return res.status(400).json({ message: 'Class capacity has been reached' });
        }

        const [alreadyIn] = await conn.query(
            `SELECT id FROM online_session_logs
             WHERE session_id = ? AND student_id = ? AND leave_time IS NULL
             LIMIT 1 FOR UPDATE`,
            [session_id, student_id]
        );

        const isRejoin = alreadyIn.length > 0;

        if (!isRejoin) {
            await conn.query(
                `INSERT INTO online_session_logs
                 (session_id, room_id, student_id, join_time, rejoin_count)
                 VALUES (?, ?, ?, ?, ?)`,
                [session_id, sessionData.room_id, student_id, nowStr, rejoinCount]
            );
        }

        await conn.commit();

        const rtcToken = generateRtcToken({
            channelName: sessionData.channel_name,
            uid:  String(student_id),
            role: 'audience'
        });
        const rtmToken = generateRtmToken({ uid: String(student_id) });

        return res.json({
            message:     isRejoin ? 'Rejoined existing session' : 'Joined session',
            appId:       process.env.AGORA_APP_ID,
            channelName: sessionData.channel_name,
            rtcToken,
            rtmToken,
            uid:  student_id,
            role: 'audience',
            studentInfo: {
                student_id,
                student_name: sessionData.student_name,
                email:        sessionData.email
            },
            tutorInfo: {
                tutor_id:   sessionData.tutor_id,
                tutor_name: sessionData.tutor_name,
                email:      sessionData.tutor_email
            }
        });

    } catch (err) {
        if (conn) await conn.rollback();
        logger.error(`joinOnlineSession error: ${err.message}`, { student_id, session_id });
        return res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (conn) conn.release();
    }
};

/* ══════════════════════════════════════════════════════════
   STUDENT — LEAVE SESSION
   ══════════════════════════════════════════════════════════ */
export const leaveOnlineSession = async (req, res) => {
    let conn;
    try {
        const student_id     = req.user.id;
        const { session_id } = req.body;

        if (!session_id) return res.status(400).json({ message: 'session_id required' });

        conn = await db.getConnection();
        await conn.beginTransaction();

        const nowStr = toMySQLDateTime();

        const [log] = await conn.query(
            `SELECT id, join_time FROM online_session_logs
             WHERE session_id = ? AND student_id = ? AND leave_time IS NULL
             ORDER BY id DESC LIMIT 1 FOR UPDATE`,
            [session_id, student_id]
        );

        if (!log.length) {
            await conn.rollback();
            return res.status(400).json({ message: 'You are not currently in this session' });
        }

        await conn.query(
            `UPDATE online_session_logs
             SET leave_time       = ?,
                 duration_seconds = TIMESTAMPDIFF(SECOND, join_time, ?)
             WHERE id = ?`,
            [nowStr, nowStr, log[0].id]
        );

        await conn.commit();
        return res.json({ message: 'Successfully left the session' });

    } catch (err) {
        if (conn) await conn.rollback();
        logger.error(`leaveOnlineSession error: ${err.message}`);
        return res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (conn) conn.release();
    }
};

/* ══════════════════════════════════════════════════════════
   TUTOR — PAUSE SESSION
   ══════════════════════════════════════════════════════════ */
export const pauseSession = async (req, res) => {
    try {
        const tutor_id       = req.user.id;
        const { session_id } = req.body;

        if (!session_id) return res.status(400).json({ message: 'session_id required' });

        const [result] = await db.query(
            `UPDATE online_session_rooms
             SET status = 'Paused'
             WHERE session_id = ? AND tutor_id = ? AND status = 'Live'`,
            [session_id, tutor_id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({ message: 'No live session found to pause' });
        }

        await db.query(
            `UPDATE master_sessions SET status = 'paused' WHERE id = ?`,
            [session_id]
        );

        return res.json({ message: 'Session paused' });

    } catch (err) {
        logger.error(`pauseSession error: ${err.message}`);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

/* ══════════════════════════════════════════════════════════
   TUTOR — RESUME SESSION
   ══════════════════════════════════════════════════════════ */
export const resumeSession = async (req, res) => {
    try {
        const tutor_id       = req.user.id;
        const { session_id } = req.body;

        if (!session_id) return res.status(400).json({ message: 'session_id required' });

        const [result] = await db.query(
            `UPDATE online_session_rooms
             SET status = 'Live'
             WHERE session_id = ? AND tutor_id = ? AND status = 'Paused'`,
            [session_id, tutor_id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({ message: 'No paused session found to resume' });
        }

        await db.query(
            `UPDATE master_sessions SET status = 'live' WHERE id = ?`,
            [session_id]
        );

        return res.json({ message: 'Session resumed' });

    } catch (err) {
        logger.error(`resumeSession error: ${err.message}`);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

/* ══════════════════════════════════════════════════════════
   TUTOR — STOP SESSION
   ══════════════════════════════════════════════════════════ */
export const stopSession = async (req, res) => {
    let conn;
    try {
        const tutor_id       = req.user.id;
        const { session_id } = req.body;

        if (!session_id) return res.status(400).json({ message: 'session_id required' });

        conn = await db.getConnection();
        await conn.beginTransaction();

        const [room] = await conn.query(
            `SELECT * FROM online_session_rooms
             WHERE session_id = ? AND tutor_id = ? AND status IN ('Live','Paused')
             ORDER BY id DESC LIMIT 1 FOR UPDATE`,
            [session_id, tutor_id]
        );

        if (!room.length) {
            await conn.rollback();
            return res.status(400).json({ message: 'No active (Live/Paused) session found' });
        }

        const roomData    = room[0];
        const roomId      = roomData.id;
        const channelName = roomData.channel_name;

        const [sessionData] = await conn.query(
            `SELECT start_time, end_time, session_date, batch_id
             FROM master_sessions WHERE id = ? FOR UPDATE`,
            [session_id]
        );

        if (!sessionData.length) {
            await conn.rollback();
            return res.status(404).json({ message: 'Session not found' });
        }

        const session        = sessionData[0];
        const sessionDateStr = getDateOnly(session.session_date);
        const startTime      = buildSessionTime(sessionDateStr, session.start_time);
        const endTime        = buildSessionTime(sessionDateStr, session.end_time);

        const plannedDurationSec = (endTime - startTime) / 1000;
        if (plannedDurationSec <= 0) {
            await conn.rollback();
            return res.status(400).json({ message: 'Invalid session timing configuration' });
        }

        const presentThreshold = (50 / 60) * plannedDurationSec;
        const lateMin          = (30 / 60) * plannedDurationSec;

        const nowStr = toMySQLDateTime();

        await conn.query(`
            UPDATE online_session_logs
            SET leave_time       = ?,
                duration_seconds = TIMESTAMPDIFF(SECOND, join_time, ?)
            WHERE session_id = ? AND leave_time IS NULL
        `, [nowStr, nowStr, session_id]);

        await conn.query(
            `UPDATE online_session_rooms
             SET status = 'Ended', ended_at = ?
             WHERE id = ?`,
            [nowStr, roomId]
        );

        await conn.query(
            `UPDATE master_sessions SET status = 'ended' WHERE id = ?`,
            [session_id]
        );

        const [header] = await conn.query(
            `INSERT INTO batch_sessions_attendance
             (batch_id, session_id, attendance_date, created_by)
             VALUES (?, ?, ?, ?)`,
            [session.batch_id, session_id, sessionDateStr, tutor_id]
        );

        const attendance_id = header.insertId;

        const [allStudents] = await conn.query(
            `SELECT id FROM master_students WHERE batch_id = ?`,
            [session.batch_id]
        );

        const [durationData] = await conn.query(
            `SELECT student_id, SUM(duration_seconds) as total_duration
             FROM online_session_logs
             WHERE session_id = ?
             GROUP BY student_id`,
            [session_id]
        );

        const durationMap = new Map(
            durationData.map(row => [row.student_id, row.total_duration || 0])
        );

        const attendanceRows = allStudents.map(student => {
            const totalSec = durationMap.get(student.id) || 0;
            let status = 'Absent';
            if      (totalSec >= presentThreshold) status = 'Present';
            else if (totalSec >= lateMin)          status = 'Late';
            return [attendance_id, student.id, status, tutor_id];
        });

        if (attendanceRows.length > 0) {
            await conn.query(
                `INSERT INTO student_attendance
                 (attendance_id, student_id, status, created_by)
                 VALUES ?`,
                [attendanceRows]
            );
        }

        await conn.commit();

        let recordingNote = 'No active recording.';
        if (roomData.recording_status === 'started') {
            try {
                await stopRecording({
                    resourceId:  roomData.resource_id,
                    sid:         roomData.recording_sid,
                    channelName: roomData.channel_name
                });

                await db.query(
                    `UPDATE online_session_rooms
                     SET recording_status = 'stopped',
                         resource_id      = NULL,
                         recording_sid    = NULL
                     WHERE id = ?`,
                    [roomId]
                );

                recordingNote = 'Recording stopped. Final MP4 URL will be saved automatically via Agora webhook in ~10-15 minutes.';

            } catch (e) {
                logger.warn(`[stopSession] Auto-stop recording failed: ${e.message}`);
                recordingNote = `Recording stop attempted but may have failed: ${e.message}`;
            }
        }

        emitSessionEnded(req, session_id, channelName);

        return res.json({
            message:        'Session ended, attendance generated',
            recording_note: recordingNote
        });

    } catch (err) {
        if (conn) await conn.rollback();
        logger.error(`stopSession error: ${err.message}`, { session_id: req.body?.session_id });
        return res.status(500).json({ error: 'Internal server error' });
    } finally {
        if (conn) conn.release();
    }
};

/* ══════════════════════════════════════════════════════════
   VIEW ATTENDANCE (Tutor — Online sessions)
   ══════════════════════════════════════════════════════════ */
export const getSessionAttendance = async (req, res) => {
    try {
        const tutor_id       = req.user.id;
        const { session_id } = req.params;

        const limit  = Math.min(parseInt(req.query.limit)  || 100, 1000);
        const offset = Math.max(parseInt(req.query.offset) || 0,   0);

        const [rows] = await db.query(
            `SELECT ms.id AS student_id, ms.student_name, ms.email, sa.status
             FROM student_attendance sa
             JOIN batch_sessions_attendance bsa ON sa.attendance_id = bsa.id
             JOIN master_students ms ON sa.student_id = ms.id
             WHERE bsa.session_id = ? AND bsa.created_by = ?
             ORDER BY ms.student_name
             LIMIT ? OFFSET ?`,
            [session_id, tutor_id, limit, offset]
        );

        return res.json(rows);

    } catch (err) {
        logger.error(`getSessionAttendance error: ${err.message}`);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

/* ══════════════════════════════════════════════════════════
   MY ATTENDANCE (Student)
   ══════════════════════════════════════════════════════════ */
export const getMyAttendance = async (req, res) => {
    try {
        const student_id = req.user.id;

        const limit  = Math.min(parseInt(req.query.limit)  || 100, 1000);
        const offset = Math.max(parseInt(req.query.offset) || 0,   0);

        const [rows] = await db.query(
            `SELECT s.session_date, s.start_time, s.end_time, sa.status,
                    mt.tutor_name
             FROM student_attendance sa
             JOIN batch_sessions_attendance bsa ON sa.attendance_id = bsa.id
             JOIN master_sessions s ON bsa.session_id = s.id
             JOIN master_tutors mt ON s.tutor_id = mt.id
             WHERE sa.student_id = ?
             ORDER BY s.session_date DESC
             LIMIT ? OFFSET ?`,
            [student_id, limit, offset]
        );

        return res.json(rows);

    } catch (err) {
        logger.error(`getMyAttendance error: ${err.message}`);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

/* ══════════════════════════════════════════════════════════
   START RECORDING (Manual)
   ══════════════════════════════════════════════════════════ */
export const startSessionRecording = async (req, res) => {
    let conn;
    try {
        const tutor_id       = req.user.id;
        const { session_id } = req.body;

        if (!session_id) return res.status(400).json({ message: 'session_id required' });

        conn = await db.getConnection();

        const [room] = await conn.query(
            `SELECT * FROM online_session_rooms
             WHERE session_id = ? AND tutor_id = ?
             ORDER BY id DESC LIMIT 1`,
            [session_id, tutor_id]
        );

        if (!room.length) {
            return res.status(404).json({ message: 'Room not found' });
        }

        if (room[0].status !== 'Live') {
            return res.status(400).json({ message: 'Session is not live' });
        }

        if (room[0].recording_status === 'started') {
            return res.status(400).json({ message: 'Recording is already in progress' });
        }

        const [activeLogs] = await conn.query(
            `SELECT DISTINCT student_id FROM online_session_logs
             WHERE session_id = ? AND leave_time IS NULL`,
            [session_id]
        );
        const studentUids = activeLogs.map(r => r.student_id);

        const recording = await startRecording({
            channelName: room[0].channel_name,
            tutorUid:    tutor_id,
            studentUids
        });

        await conn.query(
            `UPDATE online_session_rooms
             SET resource_id      = ?,
                 recording_sid    = ?,
                 recording_uid    = ?,
                 recording_status = 'started'
             WHERE id = ?`,
            [recording.resourceId, recording.sid, recording.uid, room[0].id]
        );

        return res.json({
            message:    'Recording started successfully',
            resourceId: recording.resourceId,
            sid:        recording.sid
        });

    } catch (err) {
        logger.error(`startSessionRecording error: ${err.message}`);
        return res.status(500).json({ error: err.message });
    } finally {
        if (conn) conn.release();
    }
};

/* ══════════════════════════════════════════════════════════
   STOP RECORDING (Manual)
   ══════════════════════════════════════════════════════════ */
export const stopSessionRecording = async (req, res) => {
    let conn;
    try {
        const tutor_id       = req.user.id;
        const { session_id } = req.body;

        if (!session_id) return res.status(400).json({ message: 'session_id required' });

        conn = await db.getConnection();
        await conn.beginTransaction();

        const [room] = await conn.query(
            `SELECT * FROM online_session_rooms
             WHERE session_id = ? AND tutor_id = ?
             ORDER BY id DESC LIMIT 1 FOR UPDATE`,
            [session_id, tutor_id]
        );

        if (!room.length) {
            await conn.rollback();
            return res.status(404).json({ message: 'Room not found' });
        }

        const data = room[0];

        if (data.recording_status !== 'started') {
            await conn.rollback();
            return res.status(400).json({ message: 'No active recording found' });
        }

        await conn.commit(); // release lock before external API call

        await stopRecording({
            resourceId:  data.resource_id,
            sid:         data.recording_sid,
            channelName: data.channel_name
        });

        await db.query(
            `UPDATE online_session_rooms
             SET recording_status = 'stopped',
                 resource_id      = NULL,
                 recording_sid    = NULL
             WHERE id = ?`,
            [data.id]
        );

        return res.json({
            message: 'Recording stopped. The final MP4 URL will be saved automatically via Agora webhook once upload completes (~10-15 minutes).'
        });

    } catch (err) {
        if (conn) {
            try { await conn.rollback(); } catch (_) {}
        }
        logger.error(`stopSessionRecording error: ${err.message}`);
        return res.status(500).json({ error: err.message });
    } finally {
        if (conn) conn.release();
    }
};

/* ══════════════════════════════════════════════════════════
   AGORA WEBHOOK — SIGNATURE VERIFICATION
   ══════════════════════════════════════════════════════════ */
const verifyAgoraSignature = (req) => {
    const secret = process.env.AGORA_WEBHOOK_SECRET;

    if (!secret) {
        logger.warn('[Webhook] AGORA_WEBHOOK_SECRET not set — skipping signature check');
        return true;
    }

    const signature = req.headers['agora-signature-v2'] || req.headers['agora-signature'];

    if (!signature) {
        logger.warn('[Webhook] Missing agora-signature header');
        return false;
    }

    const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(JSON.stringify(req.body));

    const expected = crypto
        .createHmac('sha256', secret)
        .update(rawBody)
        .digest('hex');

    const isValid = (signature === expected);

    if (!isValid) {
        logger.warn(`[Webhook] Agora signature mismatch`);
    }

    return isValid;
};

/* ══════════════════════════════════════════════════════════
   AGORA WEBHOOK — MAIN HANDLER
   ══════════════════════════════════════════════════════════ */
export const handleAgoraWebhook = async (req, res) => {
    res.status(200).json({ message: 'ok' });

    let body;
    try {
        const raw = Buffer.isBuffer(req.body)
            ? req.body.toString('utf8')
            : typeof req.body === 'string'
                ? req.body
                : JSON.stringify(req.body);
        body = JSON.parse(raw);
    } catch (parseErr) {
        logger.error(`[AgoraWebhook] Body parse failed: ${parseErr.message}`);
        return;
    }

    const eventType = body?.eventType;
    const payload   = body?.payload;
    const cname     = payload?.cname;
    const ipAddress = req.headers['x-forwarded-for'] || req.socket?.remoteAddress;

    await logWebhook({
        source:      'agora',
        eventType:   String(eventType ?? 'unknown'),
        channelName: cname ?? null,
        referenceId: payload?.sid ?? null,
        payload:     body,
        status:      'received',
        ipAddress
    });

    try {
        if (!verifyAgoraSignature(req)) {
            logger.warn('[AgoraWebhook] Invalid signature — ignoring payload');
            await logWebhook({
                source:       'agora',
                eventType:    String(eventType ?? 'unknown'),
                channelName:  cname ?? null,
                payload:      body,
                status:       'failed',
                errorMessage: 'Invalid signature',
                ipAddress
            });
            return;
        }

        if (!cname) {
            logger.warn(`[AgoraWebhook] No cname in payload`);
            return;
        }

        switch (eventType) {
            case 31:
            case 32:
                await handleFilesUploaded(cname, payload);
                break;

            case 11:
                logger.info(`[AgoraWebhook] Event 11: recording exited for cname=${cname}`);
                break;

            case 1:
                logger.error(`[AgoraWebhook] Event 1 (error) | cname=${cname}`);
                break;

            default:
                logger.info(`[AgoraWebhook] Unhandled eventType=${eventType}`);
        }

    } catch (err) {
        logger.error(`[AgoraWebhook] Unexpected error: ${err.message}`);
    }
};

/* ══════════════════════════════════════════════════════════
   WEBHOOK EVENT 31/32 — FILES UPLOADED TO S3
   ══════════════════════════════════════════════════════════ */
const handleFilesUploaded = async (cname, payload) => {
    const fileList = payload?.details?.fileList || [];

    if (!fileList.length) {
        logger.warn(`[AgoraWebhook] Empty fileList for cname=${cname}`);
        return;
    }

    const mp4File = fileList.find(
        f => typeof f.fileName === 'string' && f.fileName.toLowerCase().endsWith('.mp4')
    );

    if (!mp4File) {
        logger.warn(`[AgoraWebhook] No MP4 found for cname=${cname}`);
        return;
    }

    const cloudfrontBase = process.env.CLOUDFRONT_URL?.replace(/\/$/, '');
    const videoUrl       = `${cloudfrontBase}/${mp4File.fileName}`;

    const [rooms] = await db.query(
        `SELECT id, session_id FROM online_session_rooms
         WHERE channel_name = ?
         ORDER BY id DESC LIMIT 1`,
        [cname]
    );

    if (!rooms.length) {
        logger.warn(`[AgoraWebhook] No room found for channel_name="${cname}"`);
        return;
    }

    const { id: roomId, session_id } = rooms[0];

    await db.query(
        `UPDATE online_session_rooms
         SET recording_url    = ?,
             recording_status = 'completed'
         WHERE id = ?`,
        [videoUrl, roomId]
    );

    await db.query(
        `UPDATE master_sessions
         SET recording_url = ?
         WHERE id = ?`,
        [videoUrl, session_id]
    );

    await db.query(
        `UPDATE webhook_logs
         SET status = 'processed'
         WHERE source = 'agora' AND channel_name = ?
           AND status = 'received'
         ORDER BY id DESC LIMIT 1`,
        [cname]
    );

    logger.info(`[AgoraWebhook] Recording saved | session_id=${session_id} | url=${videoUrl}`);
};