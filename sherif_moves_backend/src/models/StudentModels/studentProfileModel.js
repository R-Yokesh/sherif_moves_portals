import db from "../../config/db.js";
import moment from "moment";

// ─────────────────────────────────────────────────────────────────────────────
// GET STUDENT PROFILE BY USER ID
// ─────────────────────────────────────────────────────────────────────────────

const getByUserId = async (student_id) => {
  const [rows] = await db.execute(
    `SELECT
       s.id,
       s.student_name,
       s.gender,
       s.mobile_no,
       s.parental_number,
       s.email,
       s.address,
       s.how_did_you_find_us,
       s.date_of_birth,
       s.age,
       s.experience,
       s.payment_status,
       s.batch_id,
       s.branch_id,
       s.level,
       ml.name          AS level_name,
       b.batch_name,
       b.start_date     AS batch_start_date,
       b.end_date       AS batch_end_date,
       b.total_sessions AS monthly_session_limit,
       b.frequency,
       br.branch_name
     FROM master_students s
     LEFT JOIN master_batches  b  ON s.batch_id  = b.id
     LEFT JOIN master_branches br ON s.branch_id = br.branch_id
     LEFT JOIN master_level    ml ON s.level      = ml.id
     WHERE s.id = ? AND s.is_active = 1`,
    [student_id]
  );

  return rows[0] || null;
};

// ─────────────────────────────────────────────────────────────────────────────
// GET ATTENDANCE STATS — CURRENT MONTH WINDOW
//
// Logic:
//   • monthly_session_limit  = master_batches.total_sessions (per-month cap)
//   • window_start           = MAX(batch.start_date, first day of current month)
//   • window_end             = MIN(batch.end_date,   today)
//   • total_sessions         = actual sessions in master_sessions within that
//                              window (capped at monthly_session_limit)
//   • attended               = Present + Late within the window
//   • attendance_pct         = (attended / total_sessions) * 100
//
// Returns:
//   monthly_session_limit, window_start, window_end,
//   total_sessions, attended, absent, not_marked, attendance_pct
// ─────────────────────────────────────────────────────────────────────────────

const getAttendanceStats = async (student_id, batch_id) => {
  const [[batch]] = await db.execute(
    `SELECT start_date, end_date, total_sessions AS monthly_session_limit
     FROM master_batches
     WHERE id = ? AND is_active = 1`,
    [batch_id]
  );

  if (!batch) {
    return {
      monthly_session_limit: 0,
      window_start: null,
      window_end: null,
      total_sessions: 0,
      attended: 0,
      absent: 0,
      not_marked: 0,
      attendance_pct: null,
    };
  }

  const today      = moment().utcOffset(330);
  const monthStart = today.clone().startOf("month").format("YYYY-MM-DD");
  const todayStr   = today.format("YYYY-MM-DD");

  const batchStart = moment(batch.start_date).format("YYYY-MM-DD");
  const batchEnd   = moment(batch.end_date).format("YYYY-MM-DD");

  const windowStart = batchStart > monthStart ? batchStart : monthStart;
  const windowEnd   = batchEnd   < todayStr   ? batchEnd   : todayStr;

  const monthlyLimit = batch.monthly_session_limit || 0;

  if (windowStart > windowEnd) {
    return {
      monthly_session_limit: monthlyLimit,
      window_start: windowStart,
      window_end: windowEnd,
      total_sessions: 0,
      attended: 0,
      absent: 0,
      not_marked: 0,
      attendance_pct: null,
    };
  }

  const [[{ actual_count }]] = await db.execute(
    `SELECT COUNT(*) AS actual_count
     FROM master_sessions
     WHERE batch_id    = ?
       AND is_active   = 1
       AND session_date >= ?
       AND session_date <= ?`,
    [batch_id, windowStart, windowEnd]
  );

  const total_sessions =
    monthlyLimit > 0
      ? Math.min(actual_count, monthlyLimit)
      : actual_count;

  if (total_sessions === 0) {
    return {
      monthly_session_limit: monthlyLimit,
      window_start: windowStart,
      window_end: windowEnd,
      total_sessions: 0,
      attended: 0,
      absent: 0,
      not_marked: 0,
      attendance_pct: null,
    };
  }

  const [statusRows] = await db.execute(
    `SELECT
       sa.status,
       COUNT(*) AS cnt
     FROM batch_sessions_attendance bsa
     JOIN master_sessions ms
       ON bsa.session_id   = ms.id
     LEFT JOIN student_attendance sa
       ON sa.attendance_id = bsa.id
      AND sa.student_id    = ?
      AND sa.is_active     = 1
     WHERE ms.batch_id     = ?
       AND ms.is_active    = 1
       AND ms.session_date >= ?
       AND ms.session_date <= ?
       AND bsa.is_active   = 1
     GROUP BY sa.status`,
    [student_id, batch_id, windowStart, windowEnd]
  );

  let attended   = 0;
  let absent     = 0;
  let not_marked = 0;

  for (const row of statusRows) {
    if (row.status === "Present" || row.status === "Late") attended   += Number(row.cnt);
    else if (row.status === "Absent")                       absent     += Number(row.cnt);
    else                                                    not_marked += Number(row.cnt);
  }

  const attendance_pct =
    total_sessions > 0
      ? parseFloat(((attended / total_sessions) * 100).toFixed(2))
      : null;

  return {
    monthly_session_limit: monthlyLimit,
    window_start: windowStart,
    window_end: windowEnd,
    total_sessions,
    attended,
    absent,
    not_marked,
    attendance_pct,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// GET FULL BATCH ATTENDANCE STATS — ENTIRE BATCH WINDOW
//
// Used exclusively for the perfect-attendance achievement check.
// Covers the full batch period (start_date → end_date), not just the
// current month. Called only after confirming the batch has ended.
//
// Returns:
//   total_sessions, attended, absent, not_marked, attendance_pct,
//   window_start, window_end
// ─────────────────────────────────────────────────────────────────────────────

const getFullBatchAttendanceStats = async (student_id, batch_id, batchStartDate, batchEndDate) => {
  const windowStart = moment(batchStartDate).format("YYYY-MM-DD");
  const windowEnd   = moment(batchEndDate).format("YYYY-MM-DD");

  // Count all sessions across the entire batch
  const [[{ actual_count }]] = await db.execute(
    `SELECT COUNT(*) AS actual_count
     FROM master_sessions
     WHERE batch_id     = ?
       AND is_active    = 1
       AND session_date >= ?
       AND session_date <= ?`,
    [batch_id, windowStart, windowEnd]
  );

  const total_sessions = actual_count;

  if (total_sessions === 0) {
    return {
      total_sessions: 0,
      attended: 0,
      absent: 0,
      not_marked: 0,
      attendance_pct: null,
      window_start: windowStart,
      window_end: windowEnd,
    };
  }

  const [statusRows] = await db.execute(
    `SELECT
       sa.status,
       COUNT(*) AS cnt
     FROM batch_sessions_attendance bsa
     JOIN master_sessions ms
       ON bsa.session_id   = ms.id
     LEFT JOIN student_attendance sa
       ON sa.attendance_id = bsa.id
      AND sa.student_id    = ?
      AND sa.is_active     = 1
     WHERE ms.batch_id     = ?
       AND ms.is_active    = 1
       AND ms.session_date >= ?
       AND ms.session_date <= ?
       AND bsa.is_active   = 1
     GROUP BY sa.status`,
    [student_id, batch_id, windowStart, windowEnd]
  );

  let attended   = 0;
  let absent     = 0;
  let not_marked = 0;

  for (const row of statusRows) {
    if (row.status === "Present" || row.status === "Late") attended   += Number(row.cnt);
    else if (row.status === "Absent")                       absent     += Number(row.cnt);
    else                                                    not_marked += Number(row.cnt);
  }

  const attendance_pct =
    total_sessions > 0
      ? parseFloat(((attended / total_sessions) * 100).toFixed(2))
      : null;

  return {
    total_sessions,
    attended,
    absent,
    not_marked,
    attendance_pct,
    window_start: windowStart,
    window_end: windowEnd,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// CHECK AND AWARD PERFECT ATTENDANCE ACHIEVEMENT
//
// Awards "perfect_attendance" ONLY when ALL of these conditions are true:
//   1. The batch has fully completed  → today > batch.end_date
//   2. total_sessions > 0            → there were sessions to judge
//   3. not_marked === 0              → every session has been marked
//   4. attendance_pct === 100        → student attended every session
//
// Evaluates against the FULL batch window (not just the current month).
// Uses INSERT IGNORE — idempotent, safe to call on every profile fetch.
// The UNIQUE KEY (student_id, batch_id, achievement_type) prevents duplicates.
//
// Returns: { awarded: bool, already_existed: bool, skipped: bool, reason?: string }
// ─────────────────────────────────────────────────────────────────────────────

const checkAndAwardPerfectAttendance = async (student_id, batch_id, batchEndDate) => {
  const today    = moment().utcOffset(330).format("YYYY-MM-DD");
  const batchEnd = moment(batchEndDate).format("YYYY-MM-DD");

  // ── Gate 1: Batch must be fully completed ───────────────────────────────
  if (today <= batchEnd) {
    return {
      awarded: false,
      already_existed: false,
      skipped: true,
      reason: "Batch not yet completed",
    };
  }

  // ── Fetch the batch start date for the full-window stats ────────────────
  const [[batch]] = await db.execute(
    `SELECT start_date FROM master_batches WHERE id = ? AND is_active = 1`,
    [batch_id]
  );

  if (!batch) {
    return {
      awarded: false,
      already_existed: false,
      skipped: true,
      reason: "Batch not found",
    };
  }

  // ── Fetch full-batch attendance stats ───────────────────────────────────
  const stats = await getFullBatchAttendanceStats(
    student_id,
    batch_id,
    batch.start_date,
    batchEndDate
  );

  const { total_sessions, attended, not_marked, attendance_pct } = stats;

  // ── Gate 2: Must have sessions, all marked, and 100% attendance ─────────
  if (total_sessions === 0 || not_marked > 0 || attendance_pct !== 100) {
    return {
      awarded: false,
      already_existed: false,
      skipped: false,
      reason: `Criteria not met — total: ${total_sessions}, not_marked: ${not_marked}, pct: ${attendance_pct}`,
    };
  }

  // ── Award (idempotent via INSERT IGNORE) ────────────────────────────────
  const [result] = await db.execute(
    `INSERT IGNORE INTO student_achievements
       (student_id, batch_id, achievement_type, achieved_at, meta)
     VALUES (?, ?, 'perfect_attendance', NOW(), ?)`,
    [
      student_id,
      batch_id,
      JSON.stringify({
        total_sessions,
        attended,
        window_start: stats.window_start,
        window_end:   stats.window_end,
      }),
    ]
  );

  return {
    awarded:         result.affectedRows === 1,
    already_existed: result.affectedRows === 0,
    skipped:         false,
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// GET ALL ACHIEVEMENTS FOR A STUDENT
// ─────────────────────────────────────────────────────────────────────────────

const getAchievements = async (student_id) => {
  const [rows] = await db.execute(
    `SELECT
       sa.id,
       sa.achievement_type,
       sa.achieved_at,
       sa.meta,
       b.batch_name
     FROM student_achievements sa
     JOIN master_batches b ON sa.batch_id = b.id
     WHERE sa.student_id = ?
       AND sa.is_active  = 1
     ORDER BY sa.achieved_at DESC`,
    [student_id]
  );
  return rows;
};

export default {
  getByUserId,
  getAttendanceStats,
  getFullBatchAttendanceStats,
  checkAndAwardPerfectAttendance,
  getAchievements,
};