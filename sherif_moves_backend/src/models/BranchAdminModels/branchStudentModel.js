import db from "../../config/db.js";


// =============================================
// CREATE STUDENT
// =============================================
export const createStudent = async (data) => {
  const sql = `
        INSERT INTO master_students 
        (
            student_name,
            gender,
            mobile_no,
            email,
            password,
            batch_id,
            branch_id,
            payment_status,
            parental_number,
            address,
            how_did_you_find_us,
            date_of_birth,
            is_active,
            created_by,
            level
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `;
  const [result] = await db.execute(sql, [
    data.student_name,
    data.gender,
    data.mobile_no,
    data.email,
    data.password,
    data.batch_id,
    data.branch_id,
    data.payment_status || "Pending",
    data.parental_number || null,
    data.address || null,
    data.how_did_you_find_us || null,
    data.date_of_birth || null,
    data.created_by,
    data.level || null,
  ]);
  return result.insertId;
};

// =============================================
// GET ALL STUDENTS IN BRANCH
// =============================================
export const getAllStudentsByBranch = async (branchId) => {
  const sql = `
        SELECT
            s.*,
            b.batch_name,
            b.level AS batch_level,
            br.branch_name,
            ml.name AS level_name
        FROM master_students s
        LEFT JOIN master_batches b ON s.batch_id = b.id
        LEFT JOIN master_branches br ON s.branch_id = br.branch_id
        LEFT JOIN master_level ml ON ml.id = s.level
        WHERE s.branch_id = ? AND s.is_active = 1
        ORDER BY s.id DESC
    `;
  const [rows] = await db.execute(sql, [branchId]);
  return rows;
};

// =============================================
// GET STUDENT BY ID (branch-scoped)
// =============================================
export const getStudentById = async (id, branchId) => {
  const [rows] = await db.execute(
    `SELECT * FROM master_students WHERE id = ? AND branch_id = ? AND is_active = 1`,
    [id, branchId]
  );
  return rows[0];
};

// =============================================
// UPDATE STUDENT (branch-scoped, all editable fields)
// =============================================
export const updateStudent = async (id, data, branchId) => {
  const sql = `
        UPDATE master_students 
        SET 
            student_name    = ?,
            gender          = ?,
            mobile_no       = ?,
            email           = ?,
            batch_id        = ?,
            payment_status  = ?,
            parental_number = ?,
            address         = ?,
            how_did_you_find_us = ?,
            date_of_birth   = ?,
            age             = ?,
            experience      = ?,
            level           = ?,
            updated_by      = ?
        WHERE id = ? AND branch_id = ?
    `;
  const [result] = await db.execute(sql, [
    data.student_name,
    data.gender,
    data.mobile_no,
    data.email,
    data.batch_id,
    data.payment_status,
    data.parental_number || null,
    data.address || null,
    data.how_did_you_find_us || null,
    data.date_of_birth || null,
    data.age || null,
    data.experience || null,
    data.level || null,
    data.updated_by,
    id,
    branchId,
  ]);
  return result;
};

// =============================================
// SOFT DELETE (branch-scoped)
// =============================================
export const deleteStudent = async (id, branchId, userId) => {
  const [result] = await db.execute(
    `UPDATE master_students SET is_active = 0, updated_by = ? WHERE id = ? AND branch_id = ?`,
    [userId, id, branchId]
  );
  return result;
};

// =============================================
// CHECK DUPLICATE EMAIL/MOBILE (branch-scoped)
// =============================================
export const checkDuplicate = async (email, mobile_no, branchId, excludeId = null) => {
  let sql = `
      SELECT * FROM master_students 
      WHERE (email = ? OR mobile_no = ?)
      AND branch_id = ?
      AND is_active = 1
    `;
  const params = [email, mobile_no, branchId];
  if (excludeId) {
    sql += ` AND id != ?`;
    params.push(excludeId);
  }
  const [rows] = await db.execute(sql, params);
  return rows[0];
};

// =============================================
// CHECK BATCH BELONGS TO BRANCH
// =============================================
export const checkBatchBelongsToBranch = async (batchId, branchId) => {
  const sql = `
        SELECT b.* FROM master_batches b
        WHERE b.id = ? AND b.branch_id = ? AND b.is_active = 1
    `;
  const [rows] = await db.execute(sql, [batchId, branchId]);
  return rows[0];
};

// =============================================
// GET FULL STUDENT DETAILS (branch-scoped)
// Includes: student info, attendance %, assessment history,
//           feedback log, batch history
// =============================================
export const studentDetailsById = async (studentId, branchId) => {
  const [studentRows] = await db.query(`
        SELECT
            ms.id,
            ms.student_name,
            ms.gender,
            ms.mobile_no,
            ms.parental_number,
            ms.email,
            ms.date_of_birth,
            ms.age,
            ms.experience,
            ms.payment_status,
            ms.batch_id,
            mb.batch_name,
            mb.level,
            (
                SELECT COUNT(*) FROM master_sessions sess
                WHERE sess.batch_id = mb.id AND sess.is_active = 1
            ) AS total_sessions,
            (
                SELECT COUNT(DISTINCT sa.id)
                FROM student_attendance sa
                JOIN batch_sessions_attendance bsa ON sa.attendance_id = bsa.id
                JOIN master_sessions sess ON bsa.session_id = sess.id
                WHERE sess.batch_id = mb.id
                  AND sa.student_id = ms.id
                  AND sa.status = 'Present'
                  AND sess.is_active = 1
            ) AS attended_sessions,
            ROUND(
                (
                    SELECT COUNT(DISTINCT sa.id)
                    FROM student_attendance sa
                    JOIN batch_sessions_attendance bsa ON sa.attendance_id = bsa.id
                    JOIN master_sessions sess ON bsa.session_id = sess.id
                    WHERE sess.batch_id = mb.id
                      AND sa.student_id = ms.id
                      AND sa.status = 'Present'
                      AND sess.is_active = 1
                )
                / NULLIF(
                    (SELECT COUNT(*) FROM master_sessions sess
                     WHERE sess.batch_id = mb.id AND sess.is_active = 1),
                    0
                ) * 100, 2
            ) AS attendance_percentage
        FROM master_students ms
        INNER JOIN master_batches mb ON ms.batch_id = mb.id
        WHERE ms.id = ?
          AND ms.branch_id = ?
          AND ms.is_active = 1
          AND mb.is_active = 1
        LIMIT 1
    `, [studentId, branchId]);

  if (!studentRows.length) return null;
  const student = studentRows[0];

  const [assessmentHistory] = await db.query(`
        SELECT
            sas.student_id,
            sas.batch_id,
            mb.batch_name,
            sas.assessment_id,
            a.title AS assessment_title,
            sas.average_rating,
            ROUND(sas.percentage, 0) AS score_percentage,
            DATE_FORMAT(sas.updated_at, '%d/%m/%Y') AS date
        FROM student_assessment_summaries sas
        INNER JOIN assessments a ON a.id = sas.assessment_id
        INNER JOIN master_batches mb ON mb.id = sas.batch_id
        WHERE sas.student_id = ? AND sas.status = 'completed'
        ORDER BY sas.updated_at DESC
    `, [studentId]);

  const [levelProgress] = await db.query(`
    SELECT
        slp.student_id,
        slp.batch_id,
        mb.batch_name,
        slp.level_name,
        slp.total_assessments,
        slp.completed_assessments,
        slp.pending_assessments,
        slp.overall_percentage,
        slp.is_qualified,
        DATE_FORMAT(slp.updated_at, '%d/%m/%Y %H:%i') AS updated_at
    FROM student_level_progress slp
    LEFT JOIN master_batches mb ON mb.id = slp.batch_id
    WHERE slp.student_id = ?
    ORDER BY slp.updated_at DESC
`, [studentId]);

  const [feedbackLog] = await db.query(`
        SELECT
            f.id,
            mb.batch_name,
            DATE_FORMAT(f.created_at, '%d/%m/%Y') AS date,
            CONCAT(f.rating, '/5') AS rating,
            f.comments
        FROM student_feedback_logs f
        INNER JOIN master_batches mb ON mb.id = f.batch_id
        WHERE f.student_id = ?
        ORDER BY f.created_at DESC
    `, [studentId]);

  // Batch history — same query as admin, no branch filter needed
  // (student already verified to belong to this branch above)
  const [batchHistory] = await db.query(`
        SELECT
            sbh.id,
            pb.batch_name AS previous_batch_name,
            nb.batch_name AS new_batch_name,
            pl.name AS previous_level_name,
            nl.name AS new_level_name,
            sbh.previous_payment_status,
            sbh.new_payment_status,
            sbh.change_reason,
            sbh.updated_by,
            DATE_FORMAT(sbh.updated_at, '%d/%m/%Y %H:%i') AS updated_at
        FROM student_batch_history sbh
        LEFT JOIN master_batches pb ON pb.id = sbh.previous_batch_id
        LEFT JOIN master_batches nb ON nb.id = sbh.new_batch_id
        LEFT JOIN master_level pl ON pl.id = sbh.previous_level
        LEFT JOIN master_level nl ON nl.id = sbh.new_level
        WHERE sbh.student_id = ?
        ORDER BY sbh.updated_at DESC
    `, [studentId]);

  return {
    student_info: student,
    assessment_history: assessmentHistory,
    feedback_log: feedbackLog,
    batch_history: batchHistory,
    level_progress: levelProgress[0] || null
  };
};

// =============================================
// UPGRADE STUDENT BATCH — BRANCH ADMIN
// =============================================

/**
 * Fetch student with current batch & level details (branch-scoped)
 */
export const getStudentWithBatchLevel = async (studentId, branchId) => {
  const [rows] = await db.query(`
        SELECT
            ms.id,
            ms.student_name,
            ms.batch_id,
            ms.branch_id,
            ms.payment_status,
            ms.level AS level_id,
            mb.level AS level_name,
            mb.branch_id AS batch_branch_id,
            ml.id AS level_master_id,
            ml.name AS level_master_name
        FROM master_students ms
        INNER JOIN master_batches mb ON mb.id = ms.batch_id
        LEFT JOIN master_level ml ON ml.name = mb.level
        WHERE ms.id = ?
          AND ms.branch_id = ?
          AND ms.is_active = 1
        LIMIT 1
    `, [studentId, branchId]);
  return rows[0];
};

/**
 * Fetch a batch by ID (active only, branch-scoped)
 */
export const getBatchById = async (batchId, branchId) => {
  const [rows] = await db.execute(
    `SELECT * FROM master_batches WHERE id = ? AND branch_id = ? AND is_active = 1`,
    [batchId, branchId]
  );
  return rows[0];
};

/**
 * Resolve level id from master_level by level name
 */
export const getLevelIdByName = async (levelName) => {
  if (!levelName) return null;
  const [rows] = await db.execute(
    `SELECT id FROM master_level WHERE name = ? LIMIT 1`,
    [levelName]
  );
  return rows[0]?.id || null;
};

/**
 * Upgrade student batch/level with full transaction safety.
 * Updates master_students and inserts into student_batch_history.
 */
export const upgradeStudentBatchLevel = async ({
  studentId,
  previousBatchId,
  newBatchId,
  previousLevelId,
  newLevelId,
  previousPaymentStatus,
  newPaymentStatus,
  changeReason,
  updatedBy,
}) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Update student record
    await conn.execute(`
            UPDATE master_students
            SET batch_id = ?, level = ?, payment_status = ?, updated_by = ?
            WHERE id = ?
        `, [newBatchId, newLevelId, newPaymentStatus, updatedBy, studentId]);

    // 2. Insert batch upgrade history
    await conn.execute(`
            INSERT INTO student_batch_history
                (student_id, previous_batch_id, new_batch_id, previous_level,
                 new_level, previous_payment_status, new_payment_status,
                 change_reason, updated_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
      studentId, previousBatchId, newBatchId,
      previousLevelId, newLevelId,
      previousPaymentStatus, newPaymentStatus,
      changeReason || "Batch Completion - Level Upgrade",
      updatedBy,
    ]);

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Get student batch history (standalone, for history-only endpoint)
 */
export const getStudentBatchHistory = async (studentId) => {
  const [rows] = await db.query(`
        SELECT
            sbh.id,
            pb.batch_name AS previous_batch_name,
            nb.batch_name AS new_batch_name,
            pl.name AS previous_level_name,
            nl.name AS new_level_name,
            sbh.previous_payment_status,
            sbh.new_payment_status,
            sbh.change_reason,
            sbh.updated_by,
            DATE_FORMAT(sbh.updated_at, '%d/%m/%Y %H:%i') AS updated_at
        FROM student_batch_history sbh
        LEFT JOIN master_batches pb ON pb.id = sbh.previous_batch_id
        LEFT JOIN master_batches nb ON nb.id = sbh.new_batch_id
        LEFT JOIN master_level pl ON pl.id = sbh.previous_level
        LEFT JOIN master_level nl ON nl.id = sbh.new_level
        WHERE sbh.student_id = ?
        ORDER BY sbh.updated_at DESC
    `, [studentId]);
  return rows;
};