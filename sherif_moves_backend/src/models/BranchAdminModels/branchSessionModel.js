import db from "../../config/db.js";
import moment from "moment";

// ─────────────────────────────────────────────────────────────────────────────
// INTERNAL HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Assert batch belongs to branch.
 * Returns the batch row (includes total_sessions) or throws VALIDATION_ERROR.
 */
const assertBatchBelongsToBranch = async (batch_id, branch_id) => {
  const [rows] = await db.execute(
    `SELECT id, total_sessions FROM master_batches
         WHERE id = ? AND branch_id = ? AND is_active = 1`,
    [batch_id, branch_id]
  );
  if (rows.length === 0)
    throw new Error("Access denied: Batch does not belong to your branch.");
  return rows[0];
};

/** IST-aware today string (YYYY-MM-DD). */
const todayIST = () => moment().utcOffset(330).format("YYYY-MM-DD");

// ─────────────────────────────────────────────────────────────────────────────
// DIRTY CHECK HELPER
// ─────────────────────────────────────────────────────────────────────────────

const isSessionDirty = (current, data, currentSessionDateStr) => {
  const EDITABLE_FIELDS = [
    "session_date", "start_time", "end_time",
    "chapter", "mode", "tutor_id", "video_id", "status",
  ];

  for (const field of EDITABLE_FIELDS) {
    if (!(field in data)) continue; // field not sent — no change

    let incoming = data[field] ?? null;
    let existing;

    if (field === "session_date") {
      // Normalize both sides to YYYY-MM-DD
      existing = currentSessionDateStr;
      incoming = incoming
        ? moment(incoming).utcOffset(330).format("YYYY-MM-DD")
        : null;
    } else if (field === "start_time" || field === "end_time") {
      // MySQL TIME columns come back as "HH:MM:SS"; normalize both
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
// BULK CREATE
// ─────────────────────────────────────────────────────────────────────────────

export const branchBulkCreateSessions = async (
  batch_id,
  sessions,
  userId,
  branch_id
) => {
  const batch = await assertBatchBelongsToBranch(batch_id, branch_id);

  // ── total_sessions limit ──────────────────────────────────────────────────
  const limit = batch.total_sessions;
  if (limit !== null && limit > 0) {
    const [[countRow]] = await db.execute(
      `SELECT COUNT(*) AS total FROM master_sessions
             WHERE batch_id = ? AND is_active = 1`,
      [batch_id]
    );
    if (countRow.total + sessions.length > limit)
      throw new Error(
        `Cannot add ${sessions.length} session(s). Batch allows a maximum of ` +
        `${limit} sessions and currently has ${countRow.total}.`
      );
  }

  const processedSessions = [];
  let totalAffectedRows = 0;

  for (let i = 0; i < sessions.length; i++) {
    const s = sessions[i];
    // FIX: normalize ISO date strings (e.g. "2026-04-06T00:00:00.000Z") to YYYY-MM-DD
    const sessionDate = moment(s.session_date).utcOffset(330).format("YYYY-MM-DD");
    const startTime = s.start_time;
    const endTime = s.end_time;
    const tutorId = s.tutor_id || null;
    const dayName = moment(sessionDate, "YYYY-MM-DD").format("dddd");

    // ── 0. Intra-request overlap check ───────────────────────────────────
    for (const existing of processedSessions) {
      if (
        existing.batch_id === batch_id &&
        existing.session_date === sessionDate &&
        startTime < existing.end_time &&
        endTime > existing.start_time
      ) {
        throw new Error(
          `Conflict within batch: Session ${i + 1} overlaps another session ` +
          `in this request on ${dayName} (${startTime}–${endTime}).`
        );
      }
    }

    // ── 1. Active batch overlap check ────────────────────────────────────
    const [batchConflict] = await db.execute(
      `SELECT id FROM master_sessions
             WHERE batch_id = ? AND session_date = ? AND is_active = 1
               AND (start_time < ? AND end_time > ?)`,
      [batch_id, sessionDate, endTime, startTime]
    );
    if (batchConflict.length > 0)
      throw new Error(
        `Batch Conflict: A session already exists for Batch ${batch_id} on ` +
        `${dayName} during this time range (${startTime}–${endTime}).`
      );

    // ── 2. Active tutor double-booking check ─────────────────────────────
    if (tutorId) {
      const [tutorConflict] = await db.execute(
        `SELECT id FROM master_sessions
                 WHERE tutor_id = ? AND session_date = ? AND is_active = 1
                   AND (start_time < ? AND end_time > ?)`,
        [tutorId, sessionDate, endTime, startTime]
      );
      if (tutorConflict.length > 0)
        throw new Error(
          `Tutor Conflict: This tutor is already assigned to another session ` +
          `on ${dayName} during this time. A tutor cannot be double-booked.`
        );
    }

    // ── 3. Check for a soft-deleted row that would collide with unique keys
    // ─────────────────────────────────────────────────────────────────────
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
      // Reactivate the soft-deleted row with fresh values 
      const [result] = await db.execute(
        `UPDATE master_sessions SET
                   branch_id   = ?,
                   day_of_week = ?,
                   start_time  = ?,
                   end_time    = ?,
                   chapter     = ?,
                   mode        = ?,
                   tutor_id    = ?,
                   video_id    = ?,
                   status      = ?,
                   is_active   = 1,
                   updated_by  = ?
                 WHERE id = ?`,
        [
          branch_id,
          dayName,
          startTime,
          endTime,
          s.chapter || null,
          s.mode || null,
          tutorId,
          s.video_id || null,
          s.status || "scheduled",
          userId,
          softDeletedRow.id,
        ]
      );
      totalAffectedRows += result.affectedRows;
    } else {
      // Fresh insert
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
          s.chapter || null,
          s.mode || null,
          tutorId,
          s.video_id || null,
          s.status || "scheduled",
          userId,
        ]
      );
      totalAffectedRows += result.affectedRows;
    }

    processedSessions.push({
      batch_id,
      session_date: sessionDate,
      start_time: startTime,
      end_time: endTime,
      tutor_id: tutorId,
    });
  }

  return { affectedRows: totalAffectedRows };
};

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE SINGLE SESSION
// ─────────────────────────────────────────────────────────────────────────────

export const branchUpdateSessionRow = async (id, data, branch_id) => {
  const [rows] = await db.execute(
    `SELECT * FROM master_sessions WHERE id = ?`,
    [id]
  );
  if (rows.length === 0) throw new Error("Session not found.");

  const current = rows[0];
  if (!current.is_active) throw new Error("Session not found.");

  // Branch ownership check
  await assertBatchBelongsToBranch(current.batch_id, branch_id);

  if (current.status === "completed")
    throw new Error("Completed sessions cannot be edited.");

  const sessionDateStr = moment(current.session_date).utcOffset(330).format("YYYY-MM-DD");
  const today = todayIST();

  if (moment(sessionDateStr).isBefore(today)) {
    if (!isSessionDirty(current, data, sessionDateStr)) {
      return { affectedRows: 0 };
    }
    throw new Error(
      `Session on ${sessionDateStr} is in the past and cannot be edited.`
    );
  }

  const sessionDate = data.session_date
    ? moment(data.session_date).utcOffset(330).format("YYYY-MM-DD")
    : sessionDateStr;
  const startTime = data.start_time || current.start_time;
  const endTime = data.end_time || current.end_time;
  const tutorId = data.tutor_id !== undefined ? data.tutor_id : current.tutor_id;
  const dayName = moment(sessionDate, "YYYY-MM-DD").format("dddd");

  // Batch conflict
  const [batchConflict] = await db.execute(
    `SELECT id FROM master_sessions
         WHERE batch_id = ? AND session_date = ? AND is_active = 1
           AND id != ? AND (start_time < ? AND end_time > ?)`,
    [current.batch_id, sessionDate, id, endTime, startTime]
  );
  if (batchConflict.length > 0)
    throw new Error("Batch Conflict: Another session overlaps this time.");

  // Tutor conflict
  if (tutorId) {
    const [tutorConflict] = await db.execute(
      `SELECT id FROM master_sessions
             WHERE tutor_id = ? AND session_date = ? AND is_active = 1
               AND id != ? AND (start_time < ? AND end_time > ?)`,
      [tutorId, sessionDate, id, endTime, startTime]
    );
    if (tutorConflict.length > 0)
      throw new Error("Tutor Conflict: Tutor already assigned during this time.");
  }

  const resolvedMode = data.mode ?? current.mode;
  const resolvedVideoId = "video_id" in data ? (data.video_id ?? null) : current.video_id;

  if (resolvedMode === "pre_record" && !resolvedVideoId)
    throw new Error(`video_id is required when mode is "${resolvedMode}".`);

  const [result] = await db.execute(
    `UPDATE master_sessions SET
           session_date = ?, day_of_week = ?, start_time = ?, end_time = ?,
           chapter = ?, mode = ?, tutor_id = ?, video_id = ?,
           status = ?, updated_by = ?
         WHERE id = ?`,
    [
      sessionDate,
      dayName,
      startTime,
      endTime,
      data.chapter ?? current.chapter,
      resolvedMode,
      tutorId,
      resolvedVideoId,
      data.status ?? current.status,
      data.updated_by,
      id,
    ]
  );
  return result;
};

// ─────────────────────────────────────────────────────────────────────────────
// BULK UPDATE  (mixed: existing ids → UPDATE, missing ids → INSERT)
// ─────────────────────────────────────────────────────────────────────────────

export const branchBulkUpdateSessions = async (sessions, updatedBy, branch_id) => {
  const results = [];
  for (const s of sessions) {
    if (!s.id) throw new Error("Each session must include an `id` field.");
    const result = await branchUpdateSessionRow(
      s.id,
      { ...s, updated_by: updatedBy },
      branch_id
    );
    results.push({ id: s.id, affectedRows: result.affectedRows });
  }
  return results;
};

// ─────────────────────────────────────────────────────────────────────────────
// BULK DELETE
// ─────────────────────────────────────────────────────────────────────────────

export const branchBulkDeleteSessions = async (ids, userId, branch_id) => {
  const today = todayIST();
  const results = [];

  for (const id of ids) {
    const [rows] = await db.execute(
      `SELECT ms.status, ms.session_date, ms.is_active
             FROM master_sessions ms
             JOIN master_batches mb ON ms.batch_id = mb.id
             WHERE ms.id = ? AND mb.branch_id = ?`,
      [id, branch_id]
    );

    if (rows.length === 0 || !rows[0].is_active)
      throw new Error(`Session ${id} not found or access denied.`);

    if (rows[0].status === "completed")
      throw new Error(`Session ${id} is completed and cannot be deleted.`);

    const sessionDateStr = moment(rows[0].session_date).utcOffset(330).format("YYYY-MM-DD");
    if (moment(sessionDateStr).isBefore(today))
      throw new Error(
        `Session ${id} is in the past (${sessionDateStr}) and cannot be deleted.`
      );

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

export const branchGetSessionsByBatchId = async (batchId, branch_id) => {
  await assertBatchBelongsToBranch(batchId, branch_id);

  const [rows] = await db.execute(
    `SELECT ms.*, t.tutor_name
         FROM master_sessions ms
         LEFT JOIN master_tutors t ON ms.tutor_id = t.id
         WHERE ms.batch_id = ? AND ms.is_active = 1
         ORDER BY ms.session_date ASC`,
    [batchId]
  );
  return rows;
};

// ─────────────────────────────────────────────────────────────────────────────
// SOFT DELETE SINGLE SESSION
// ─────────────────────────────────────────────────────────────────────────────

export const branchDeleteSessionRow = async (id, userId, branch_id) => {
  const [rows] = await db.execute(
    `SELECT ms.status, ms.session_date, ms.is_active
         FROM master_sessions ms
         JOIN master_batches mb ON ms.batch_id = mb.id
         WHERE ms.id = ? AND mb.branch_id = ?`,
    [id, branch_id]
  );

  if (rows.length === 0 || !rows[0].is_active)
    throw new Error("Session not found or access denied.");

  if (rows[0].status === "completed")
    throw new Error("Completed sessions cannot be deleted.");

  const today = todayIST();
  const sessionDateStr = moment(rows[0].session_date).utcOffset(330).format("YYYY-MM-DD");

  if (moment(sessionDateStr).isBefore(today))
    throw new Error(
      `Session on ${sessionDateStr} is in the past and cannot be deleted.`
    );

  const [result] = await db.execute(
    `UPDATE master_sessions SET is_active = 0, updated_by = ? WHERE id = ?`,
    [userId, id]
  );
  if (result.affectedRows === 0) throw new Error("Session not found.");
  return result;
};

// ─────────────────────────────────────────────────────────────────────────────
// GET AVAILABLE TUTORS FOR A SESSION SLOT  (branch-scoped)
// Only returns tutors belonging to this branch who are free in the given slot.
// ─────────────────────────────────────────────────────────────────────────────

export const branchGetAvailableTutors = async ({
  session_date,
  start_time,
  end_time,
  branch_id,
  exclude_session_id = null,
}) => {
  const [allTutors] = await db.execute(
    `SELECT id, tutor_name FROM master_tutors
         WHERE is_active = 1 AND branch_id = ?`,
    [branch_id]
  );

  let bookedQuery = `
        SELECT DISTINCT tutor_id FROM master_sessions
        WHERE session_date = ? AND is_active = 1
          AND tutor_id IS NOT NULL
          AND (start_time < ? AND end_time > ?)
    `;
  const bookedParams = [session_date, end_time, start_time];

  if (exclude_session_id) {
    bookedQuery += ` AND id != ?`;
    bookedParams.push(exclude_session_id);
  }

  const [bookedRows] = await db.execute(bookedQuery, bookedParams);
  const bookedIds = new Set(bookedRows.map((r) => r.tutor_id));

  return allTutors.filter((t) => !bookedIds.has(t.id));
};

// ─────────────────────────────────────────────────────────────────────────────
// COUNT ACTIVE SESSIONS FOR A BATCH
// ─────────────────────────────────────────────────────────────────────────────

export const branchCountActiveSessionsForBatch = async (batchId) => {
  const [[row]] = await db.execute(
    `SELECT COUNT(*) AS total FROM master_sessions
         WHERE batch_id = ? AND is_active = 1`,
    [batchId]
  );
  return row.total;
};

// ─────────────────────────────────────────────────────────────────────────────
// GET BATCH SESSION LIMIT  (branch-scoped ownership check included)
// ─────────────────────────────────────────────────────────────────────────────

export const branchGetBatchSessionLimit = async (batchId, branch_id) => {
  const [rows] = await db.execute(
    `SELECT total_sessions FROM master_batches
         WHERE id = ? AND branch_id = ? AND is_active = 1`,
    [batchId, branch_id]
  );
  return rows.length > 0 ? rows[0].total_sessions : null;
};