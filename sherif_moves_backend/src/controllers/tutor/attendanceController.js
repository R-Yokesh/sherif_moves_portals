import db from "../../config/db.js";

/* ──────────────────────────────────────────────────────────
   VALID MODES AND STATUSES
   ────────────────────────────────────────────────────────── */
const OFFLINE_MODES = ['offline', 'pre_record'];
const VALID_OFFLINE_STATUS = ['Present', 'Absent', 'Late'];

/* ══════════════════════════════════════════════════════════
   TUTOR - LIST SESSIONS FOR ATTENDANCE
   ══════════════════════════════════════════════════════════ */
export const listTutorSessions = async (req, res) => {
    try {
        const tutor_id = req.user.id;

        const [sessions] = await db.query(`
            SELECT
                s.id,
                s.session_date,
                s.start_time,
                s.end_time,
                s.status,
                s.mode,
                b.batch_name,
                CASE
                    WHEN bsa.is_finalized = 1 THEN 1
                    ELSE 0
                END as attendance_submitted
            FROM master_sessions s
            JOIN master_batches b ON s.batch_id = b.id
            LEFT JOIN batch_sessions_attendance bsa
                ON bsa.session_id = s.id
            WHERE s.tutor_id = ?
            ORDER BY s.session_date DESC
        `, [tutor_id]);

        return res.json(sessions);

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

/* ══════════════════════════════════════════════════════════
   TUTOR - VIEW SESSION STUDENT ATTENDANCE
   ══════════════════════════════════════════════════════════ */
export const getSessionStudentsForAttendance = async (req, res) => {
    let conn;
    try {
        const tutor_id = req.user.id;
        const { session_id } = req.params;

        // Fetch session + batch info, ensure it belongs to this tutor
        const [sessionRows] = await db.query(
            `SELECT s.*, b.batch_name, b.level, b.id as batch_id
             FROM master_sessions s
             JOIN master_batches b ON s.batch_id = b.id
             WHERE s.id = ? AND s.tutor_id = ?`,
            [session_id, tutor_id]
        );

        if (!sessionRows.length) {
            return res.status(404).json({ message: 'Session not found' });
        }

        const sessionData = sessionRows[0];

        /* ── ONLINE MODE ──────────────────────────────────────
           Attendance header is created by stopSession.
           Just read whatever is already there.
        ─────────────────────────────────────────────────────── */
        if (sessionData.mode === 'online') {
            const [attendanceHeader] = await db.query(
                `SELECT id, is_finalized
                 FROM batch_sessions_attendance
                 WHERE session_id = ?`,
                [session_id]
            );

            if (!attendanceHeader.length) {
                return res.status(400).json({
                    message: 'Auto attendance not generated yet. End the session first.'
                });
            }

            const attendance_id = attendanceHeader[0].id;

            const [students] = await db.query(`
                SELECT
                    ms.id   AS student_id,
                    ms.student_name,
                    sa.status,
                    sa.notes
                FROM student_attendance sa
                JOIN master_students ms ON sa.student_id = ms.id
                WHERE sa.attendance_id = ?
                ORDER BY ms.student_name
            `, [attendance_id]);

            return res.json({
                session: sessionData,
                is_finalized: attendanceHeader[0].is_finalized,
                students
            });
        }

        /* ── OFFLINE / PRE_RECORDED MODE ── */
        if (OFFLINE_MODES.includes(sessionData.mode)) {
            // Date restriction — session date only (IST-aware)
            const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
            const sessionDateStr = new Date(sessionData.session_date)
                .toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

            if (sessionDateStr !== todayStr) {
                return res.status(400).json({
                    message: 'Attendance can only be marked on the scheduled session date'
                });
            }

            conn = await db.getConnection();
            await conn.beginTransaction();

            // Check if header already exists
            const [existingHeader] = await conn.query(
                `SELECT id, is_finalized
                 FROM batch_sessions_attendance
                 WHERE session_id = ?
                 FOR UPDATE`,
                [session_id]
            );

            let attendance_id;
            let is_finalized = 0;

            if (existingHeader.length) {
                // Header already exists — just read current state
                attendance_id = existingHeader[0].id;
                is_finalized = existingHeader[0].is_finalized;
                await conn.commit();
            } else {
                // First open — create header and default-Absent rows for all batch students
                const [header] = await conn.query(
                    `INSERT INTO batch_sessions_attendance
                     (batch_id, session_id, attendance_date, created_by)
                     VALUES (?, ?, ?, ?)`,
                    [sessionData.batch_id, session_id, sessionDateStr, tutor_id]
                );

                attendance_id = header.insertId;

                const [allStudents] = await conn.query(
                    `SELECT id FROM master_students WHERE batch_id = ?`,
                    [sessionData.batch_id]
                );

                if (allStudents.length > 0) {
                    const defaultRows = allStudents.map(s => [attendance_id, s.id, 'Absent', tutor_id]);
                    await conn.query(
                        `INSERT INTO student_attendance
                         (attendance_id, student_id, status, created_by)
                         VALUES ?`,
                        [defaultRows]
                    );
                }

                await conn.commit();
            }

            // Read the current attendance rows (outside transaction)
            const [students] = await db.query(`
                SELECT
                    ms.id   AS student_id,
                    ms.student_name,
                    sa.status,
                    sa.notes
                FROM student_attendance sa
                JOIN master_students ms ON sa.student_id = ms.id
                WHERE sa.attendance_id = ?
                ORDER BY ms.student_name
            `, [attendance_id]);

            return res.json({
                session: sessionData,
                is_finalized,
                students
            });
        }

        // Unknown mode
        return res.status(400).json({ message: `Unsupported session mode: ${sessionData.mode}` });

    } catch (err) {
        if (conn) {
            try { await conn.rollback(); } catch (_) { }
        }
        return res.status(500).json({ error: err.message });
    } finally {
        if (conn) conn.release();
    }
};

/* ══════════════════════════════════════════════════════════
   TUTOR - SUBMIT / UPDATE ATTENDANCE
   ══════════════════════════════════════════════════════════ */
export const submitSessionAttendance = async (req, res) => {
    try {
        const tutor_id = req.user.id;
        const { session_id } = req.params;
        const { students } = req.body;

        /*
          Expected body:
          {
            students: [
              { student_id: 1, status: "Present", notes: "Good" },
              { student_id: 2, status: "Absent",  notes: "" }
            ]
          }
        */

        if (!Array.isArray(students) || students.length === 0) {
            return res.status(400).json({ message: 'students array is required' });
        }

        // Validate session belongs to tutor
        const [sessionRows] = await db.query(
            `SELECT * FROM master_sessions
             WHERE id = ? AND tutor_id = ?`,
            [session_id, tutor_id]
        );

        if (!sessionRows.length) {
            return res.status(404).json({ message: 'Session not found' });
        }

        const sessionData = sessionRows[0];

        /* ── Extra validations for offline / pre_record ───── */
        if (OFFLINE_MODES.includes(sessionData.mode)) {
            // Date restriction
            const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
            const sessionDateStr = new Date(sessionData.session_date)
                .toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

            if (sessionDateStr !== todayStr) {
                return res.status(400).json({
                    message: 'Attendance can only be submitted on the scheduled session date'
                });
            }

            // Status validation
            const invalidStatuses = students
                .map(s => s.status)
                .filter(st => !VALID_OFFLINE_STATUS.includes(st));

            if (invalidStatuses.length > 0) {
                return res.status(400).json({
                    message: `Invalid status value(s): ${[...new Set(invalidStatuses)].join(', ')}. Allowed: ${VALID_OFFLINE_STATUS.join(', ')}`
                });
            }
        }

        // Get attendance header
        const [attendanceHeader] = await db.query(
            `SELECT * FROM batch_sessions_attendance
             WHERE session_id = ?`,
            [session_id]
        );

        if (!attendanceHeader.length) {
            return res.status(400).json({
                message: 'Attendance record not found. Open the attendance page first.'
            });
        }

        if (attendanceHeader[0].is_finalized) {
            return res.status(400).json({ message: 'Attendance already submitted' });
        }

        const attendance_id = attendanceHeader[0].id;

        // Update each student's attendance row
        for (const student of students) {
            await db.query(`
                UPDATE student_attendance
                SET status = ?,
                    notes = ?,
                    updated_by = ?,
                    updated_at = NOW()
                WHERE attendance_id = ?
                  AND student_id = ?
            `, [
                student.status,
                student.notes || null,
                tutor_id,
                attendance_id,
                student.student_id
            ]);
        }

        // Mark finalized
        await db.query(`
            UPDATE batch_sessions_attendance
            SET is_finalized = 1,
                finalized_by = ?,
                finalized_at = NOW()
            WHERE id = ?
        `, [tutor_id, attendance_id]);

        return res.json({ message: 'Attendance submitted successfully' });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};