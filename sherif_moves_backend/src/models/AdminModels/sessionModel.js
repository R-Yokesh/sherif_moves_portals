import db from "../../config/db.js";
import moment from "moment";

// ─────────────────────────────────────────────────────────────────────────────
// BULK CREATE
// ─────────────────────────────────────────────────────────────────────────────

export const bulkCreateSessions = async (batch_id, sessions, userId, branch_id) => {
    const processedSessions = []; // tracks in-request sessions to catch self-conflicts
    let totalAffectedRows   = 0;

    for (let i = 0; i < sessions.length; i++) {
        const s           = sessions[i];
        const sessionDate = moment(s.session_date).utcOffset(330).format("YYYY-MM-DD");
        const startTime   = s.start_time;
        const endTime     = s.end_time;
        const tutorId     = s.tutor_id || null;
        const dayName = moment(sessionDate, "YYYY-MM-DD").format("dddd");

        // ── 0. Intra-request overlap check ───────────────────────────────────
        for (const existing of processedSessions) {
            if (
                existing.batch_id    === batch_id &&
                existing.session_date === sessionDate &&
                startTime < existing.end_time &&
                endTime   > existing.start_time
            ) {
                throw new Error(
                    `Conflict within batch: Session ${i + 1} overlaps an existing session ` +
                    `for the same batch on ${dayName} (${startTime}–${endTime}). ` +
                    `All sessions in a batch must have non-overlapping time slots.`
                );
            }
        }

        // ── 1. Active batch overlap check ────────────────────────────────────
        const [batchConflict] = await db.execute(
            `SELECT id FROM master_sessions
             WHERE batch_id = ?
               AND session_date = ?
               AND is_active = 1
               AND (start_time < ? AND end_time > ?)`,
            [batch_id, sessionDate, endTime, startTime]
        );

        if (batchConflict.length > 0) {
            throw new Error(
                `Batch Conflict: A session already exists for Batch ${batch_id} on ${dayName} ` +
                `during this time range (${startTime}–${endTime}). ` +
                `The combination of batch, date, and time range must not overlap.`
            );
        }

        // ── 2. Active tutor double-booking check ─────────────────────────────
        if (tutorId) {
            const [tutorConflict] = await db.execute(
                `SELECT id FROM master_sessions
                 WHERE tutor_id = ?
                   AND session_date = ?
                   AND is_active = 1
                   AND (start_time < ? AND end_time > ?)`,
                [tutorId, sessionDate, endTime, startTime]
            );

            if (tutorConflict.length > 0) {
                throw new Error(
                    `Tutor Conflict: This tutor is already assigned to another session on ${dayName} ` +
                    `during this time. A tutor cannot be double-booked across batches.`
                );
            }
        }

        // ── 3. Check for a soft-deleted row that would collide with unique keys
        let softDeletedRow = null;

        // Check uniq_session collision (batch_id + session_date)
        const [sdByDate] = await db.execute(
            `SELECT id FROM master_sessions
             WHERE batch_id = ? AND session_date = ? AND is_active = 0
             LIMIT 1`,
            [batch_id, sessionDate]
        );
        if (sdByDate.length > 0) softDeletedRow = sdByDate[0];

        // If no date collision, also check tutor slot collision
        if (!softDeletedRow && tutorId) {
            const [sdByTutor] = await db.execute(
                `SELECT id FROM master_sessions
                 WHERE tutor_id = ? AND session_date = ? AND start_time = ? AND is_active = 0
                 LIMIT 1`,
                [tutorId, sessionDate, startTime]
            );
            if (sdByTutor.length > 0) softDeletedRow = sdByTutor[0];
        }

        if (softDeletedRow) {
            // ── Reactivate the soft-deleted row with fresh values ─────────────
            const [result] = await db.execute(
                `UPDATE master_sessions SET
                   branch_id    = ?,
                   day_of_week  = ?,
                   start_time   = ?,
                   end_time     = ?,
                   chapter      = ?,
                   mode         = ?,
                   tutor_id     = ?,
                   video_id     = ?,
                   status       = ?,
                   is_active    = 1,
                   updated_by   = ?
                 WHERE id = ?`,
                [
                    branch_id,
                    dayName,
                    startTime,
                    endTime,
                    s.chapter  || null,
                    s.mode     || null,
                    tutorId,
                    s.video_id || null,
                    s.status   || "scheduled",
                    userId,
                    softDeletedRow.id,
                ]
            );
            totalAffectedRows += result.affectedRows;
        } else {
            // ── Fresh insert ──────────────────────────────────────────────────
            const [result] = await db.execute(
                `INSERT INTO master_sessions
                 (batch_id, branch_id, session_date, day_of_week, start_time, end_time,
                  chapter, mode, tutor_id, video_id, status, is_active, created_by)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
                [
                    batch_id,
                    branch_id,
                    sessionDate,
                    dayName,
                    startTime,
                    endTime,
                    s.chapter  || null,
                    s.mode     || null,
                    tutorId,
                    s.video_id || null,
                    s.status   || "scheduled",
                    userId,
                ]
            );
            totalAffectedRows += result.affectedRows;
        }

        processedSessions.push({
            batch_id,
            session_date: sessionDate,
            start_time:   startTime,
            end_time:     endTime,
            tutor_id:     tutorId,
        });
    }

    return { affectedRows: totalAffectedRows };
};

// ─────────────────────────────────────────────────────────────────────────────
// DIRTY CHECK HELPER
// ─────────────────────────────────────────────────────────────────────────────

const isSessionDirty = (current, data, currentSessionDateStr) => {
    const EDITABLE_FIELDS = ["session_date", "start_time", "end_time", "chapter", "mode", "tutor_id", "video_id", "status"];

    for (const field of EDITABLE_FIELDS) {
        if (!(field in data)) continue; // field not sent — no change

        let incoming = data[field] ?? null;
        let existing;

        if (field === "session_date") {
            existing = currentSessionDateStr;
            incoming = incoming ? moment(incoming).utcOffset(330).format("YYYY-MM-DD") : null;
        } else if (field === "start_time" || field === "end_time") {
            existing = current[field] ? String(current[field]).substring(0, 8) : null;
            incoming = incoming ? String(incoming).substring(0, 8) : null;
        } else {
            existing = current[field] ?? null;
        }

        if (String(incoming) !== String(existing)) return true;
    }
    return false;
};

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE SINGLE SESSION
// ─────────────────────────────────────────────────────────────────────────────

export const updateSessionRow = async (id, data) => {
    const [currentRows] = await db.execute(
        `SELECT * FROM master_sessions WHERE id = ?`,
        [id]
    );

    if (currentRows.length === 0) throw new Error("Session not found.");

    const current = currentRows[0];

    // Guard: soft-deleted sessions cannot be edited
    if (!current.is_active) {
        throw new Error("Session not found.");
    }

    // Guard: completed sessions cannot be edited
    if (current.status === "completed") {
        throw new Error("Completed sessions cannot be edited.");
    }

    // Normalize DB session_date to YYYY-MM-DD (MySQL returns a Date object)
    const today          = moment().utcOffset(330).format("YYYY-MM-DD");
    const sessionDateStr = moment(current.session_date).utcOffset(330).format("YYYY-MM-DD");

    // Guard: past-date sessions cannot be edited — BUT only if something
    // actually changed. If the frontend sends the same data back (no real edit),
    // skip the whole update silently rather than throwing.
    if (moment(sessionDateStr).isBefore(today)) {
        if (!isSessionDirty(current, data, sessionDateStr)) {
            // Nothing changed — treat as a no-op success
            return { affectedRows: 0 };
        }
        throw new Error(
            `Session on ${sessionDateStr} is in the past and cannot be edited.`
        );
    }

    const sessionDate = data.session_date
        ? moment(data.session_date).utcOffset(330).format("YYYY-MM-DD")
        : sessionDateStr;
    const startTime   = data.start_time   || current.start_time;
    const endTime     = data.end_time     || current.end_time;
    const tutorId     = data.tutor_id !== undefined ? data.tutor_id : current.tutor_id;
    const batchId     = current.batch_id;

    const dayName = moment(sessionDate, "YYYY-MM-DD").format("dddd");

    // ── Batch conflict ────────────────────────────────────────────────────────
    const [batchConflict] = await db.execute(
        `SELECT id FROM master_sessions
         WHERE batch_id = ?
           AND session_date = ?
           AND is_active = 1
           AND id != ?
           AND (start_time < ? AND end_time > ?)`,
        [batchId, sessionDate, id, endTime, startTime]
    );

    if (batchConflict.length > 0) {
        throw new Error("Batch Conflict: Another session overlaps this time.");
    }

    // ── Tutor conflict (only when tutor is assigned) ──────────────────────────
    if (tutorId) {
        const [tutorConflict] = await db.execute(
            `SELECT id FROM master_sessions
             WHERE tutor_id = ?
               AND session_date = ?
               AND is_active = 1
               AND id != ?
               AND (start_time < ? AND end_time > ?)`,
            [tutorId, sessionDate, id, endTime, startTime]
        );

        if (tutorConflict.length > 0) {
            throw new Error("Tutor Conflict: Tutor already assigned during this time.");
        }
    }

    // ── video_id: NEVER required on update ───────────────────────────────────
    const resolvedMode    = data.mode    ?? current.mode;
    const resolvedVideoId = "video_id" in data ? (data.video_id ?? null) : current.video_id;

    const sql = `
        UPDATE master_sessions SET
          session_date = ?,
          day_of_week  = ?,
          start_time   = ?,
          end_time     = ?,
          chapter      = ?,
          mode         = ?,
          tutor_id     = ?,
          video_id     = ?,
          status       = ?,
          updated_by   = ?
        WHERE id = ?
    `;

    const [result] = await db.execute(sql, [
        sessionDate,
        dayName,
        startTime,
        endTime,
        data.chapter ?? current.chapter,
        resolvedMode,
        tutorId,
        resolvedVideoId,
        data.status  ?? current.status,
        data.updated_by,
        id,
    ]);

    return result;
};

// ─────────────────────────────────────────────────────────────────────────────
// BULK UPDATE
// ─────────────────────────────────────────────────────────────────────────────

export const bulkUpdateSessions = async (sessions, updatedBy) => {
    const results = [];

    for (const s of sessions) {
        if (!s.id) throw new Error("Each session must include an `id` field.");
        const result = await updateSessionRow(s.id, { ...s, updated_by: updatedBy });
        results.push({ id: s.id, affectedRows: result.affectedRows });
    }

    return results;
};

// ─────────────────────────────────────────────────────────────────────────────
// BULK DELETE
// ─────────────────────────────────────────────────────────────────────────────

export const bulkDeleteSessions = async (ids, userId) => {
    const today = moment().utcOffset(330).format("YYYY-MM-DD");

    for (const id of ids) {
        const [rows] = await db.execute(
            `SELECT status, session_date, is_active FROM master_sessions WHERE id = ?`,
            [id]
        );

        if (rows.length === 0 || !rows[0].is_active) {
            throw new Error(`Session ${id} not found.`);
        }

        if (rows[0].status === "completed") {
            throw new Error(`Session ${id} is completed and cannot be deleted.`);
        }

        // FIX: normalize session_date to "YYYY-MM-DD" before comparing
        const sessionDateStr = moment(rows[0].session_date).utcOffset(330).format("YYYY-MM-DD");
        if (moment(sessionDateStr).isBefore(today)) {
            throw new Error(
                `Session ${id} is in the past (${sessionDateStr}) and cannot be deleted.`
            );
        }
    }

    const results = [];

    for (const id of ids) {
        const [result] = await db.execute(
            `UPDATE master_sessions SET is_active = 0, updated_by = ? WHERE id = ?`,
            [userId, id]
        );
        results.push({ id, affectedRows: result.affectedRows });
    }

    return results;
};

// ─────────────────────────────────────────────────────────────────────────────
// GET SESSIONS BY BATCH
// ─────────────────────────────────────────────────────────────────────────────

export const getSessionsByBatchId = async (batchId) => {
    const sql = `
        SELECT ms.*, t.tutor_name
        FROM master_sessions ms
        LEFT JOIN master_tutors t ON ms.tutor_id = t.id
        WHERE ms.batch_id = ? AND ms.is_active = 1
        ORDER BY ms.session_date ASC
    `;
    const [rows] = await db.execute(sql, [batchId]);
    return rows;
};

// ─────────────────────────────────────────────────────────────────────────────
// SOFT DELETE SINGLE SESSION
// ─────────────────────────────────────────────────────────────────────────────

export const deleteSessionRow = async (id, userId) => {
    const [rows] = await db.execute(
        `SELECT status, session_date, is_active FROM master_sessions WHERE id = ?`,
        [id]
    );

    if (rows.length === 0 || !rows[0].is_active) {
        throw new Error("Session not found.");
    }

    if (rows[0].status === "completed") {
        throw new Error("Completed sessions cannot be deleted.");
    }

    // FIX: normalize session_date to "YYYY-MM-DD" before comparing
    const today          = moment().utcOffset(330).format("YYYY-MM-DD");
    const sessionDateStr = moment(rows[0].session_date).utcOffset(330).format("YYYY-MM-DD");

    if (moment(sessionDateStr).isBefore(today)) {
        throw new Error(
            `Session on ${sessionDateStr} is in the past and cannot be deleted.`
        );
    }

    const [result] = await db.execute(
        `UPDATE master_sessions SET is_active = 0, updated_by = ? WHERE id = ?`,
        [userId, id]
    );

    if (result.affectedRows === 0) throw new Error("Session not found.");

    return result;
};

// ─────────────────────────────────────────────────────────────────────────────
// GET AVAILABLE TUTORS FOR A SESSION SLOT
// ─────────────────────────────────────────────────────────────────────────────

export const getAvailableTutorsForSession = async ({
    session_date,
    start_time,
    end_time,
    exclude_session_id = null,
}) => {
    // All active tutors
    const [allTutors] = await db.execute(
        `SELECT id, tutor_name FROM master_tutors WHERE is_active = 1`
    );

    // Tutors already booked in an overlapping slot on this date
    let bookedQuery = `
        SELECT DISTINCT tutor_id
        FROM master_sessions
        WHERE session_date = ?
          AND is_active = 1
          AND tutor_id IS NOT NULL
          AND (start_time < ? AND end_time > ?)
    `;
    const bookedParams = [session_date, end_time, start_time];

    if (exclude_session_id) {
        bookedQuery += ` AND id != ?`;
        bookedParams.push(exclude_session_id);
    }

    const [bookedRows] = await db.execute(bookedQuery, bookedParams);
    const bookedIds    = new Set(bookedRows.map((r) => r.tutor_id));

    return allTutors.filter((t) => !bookedIds.has(t.id));
};

// ─────────────────────────────────────────────────────────────────────────────
// COUNT ACTIVE SESSIONS FOR A BATCH
// ─────────────────────────────────────────────────────────────────────────────

export const countActiveSessionsForBatch = async (batchId) => {
    const [[row]] = await db.execute(
        `SELECT COUNT(*) AS total FROM master_sessions WHERE batch_id = ? AND is_active = 1`,
        [batchId]
    );
    return row.total;
};

// ─────────────────────────────────────────────────────────────────────────────
// GET BATCH TOTAL_SESSIONS LIMIT
// ─────────────────────────────────────────────────────────────────────────────

export const getBatchSessionLimit = async (batchId) => {
    const [rows] = await db.execute(
        `SELECT total_sessions FROM master_batches WHERE id = ? AND is_active = 1`,
        [batchId]
    );
    return rows.length > 0 ? rows[0].total_sessions : null;
};