import db from "../../config/db.js";

/**
 * GET ALL STUDENTS IN TUTOR'S BATCHES
 * Fetches all active students enrolled in batches assigned to the tutor
 */
export const getTutorStudents = async (tutorId, branchId, filters = {}) => {
  let sql = `
    SELECT DISTINCT
      ms.id,
      ms.student_name,
      ms.email,
      ms.mobile_no,
      ms.gender,
      ms.batch_id,
      mb.batch_name,
      mb.level,
      ms.payment_status,
      ms.is_active,
      ms.created_at,
      
      -- Session Count for this batch
      (
        SELECT COUNT(*) 
        FROM master_sessions sess
        WHERE sess.batch_id = mb.id
      ) AS total_sessions,
      
      -- Attended Sessions Count
      (
        SELECT COUNT(DISTINCT sa.id)
        FROM student_attendance sa
        JOIN batch_sessions_attendance bsa ON sa.attendance_id = bsa.id
        JOIN master_sessions sess ON bsa.session_id = sess.id
        WHERE sess.batch_id = mb.id 
        AND sa.student_id = ms.id
        AND sa.status = 'present'
      ) AS attended_sessions

    FROM master_students ms
    INNER JOIN master_batches mb ON ms.batch_id = mb.id
    INNER JOIN master_tutors mt ON mb.tutor_id = mt.id
    WHERE mt.id = ?
      AND ms.is_active = 1
      AND mb.is_active = 1
  `;

  const params = [tutorId];

  // Branch filter
  if (branchId) {
    sql += ` AND mb.branch_id = ?`;
    params.push(branchId);
  }

  // Batch ID filter
  if (filters.batch_id) {
    sql += ` AND ms.batch_id = ?`;
    params.push(filters.batch_id);
  }

  // Level filter
  if (filters.level) {
    sql += ` AND mb.level = ?`;
    params.push(filters.level);
  }

  // Payment status filter
  if (filters.payment_status) {
    sql += ` AND ms.payment_status = ?`;
    params.push(filters.payment_status);
  }

  // Student name search
  if (filters.student_name) {
    sql += ` AND ms.student_name LIKE ?`;
    params.push(`%${filters.student_name}%`);
  }

  sql += ` ORDER BY ms.created_at DESC`;

  const [rows] = await db.execute(sql, params);
  return rows;
};

/**
 * GET SINGLE STUDENT BY ID
 * Validates that student belongs to tutor's batch
 */
export const getTutorStudentById = async (tutorId, branchId, studentId) => {
  const sql = `
    SELECT 
      ms.*,
      mb.batch_name,
      mb.level,
      mb.start_date,
      mb.end_date,
      mb.tutor_id,
      mt.tutor_name,
      
      -- Batch Session Details
      (
        SELECT COUNT(*) 
        FROM master_sessions sess
        WHERE sess.batch_id = mb.id
      ) AS total_sessions,
      
      -- Attended Sessions
      (
        SELECT COUNT(DISTINCT sa.id)
        FROM student_attendance sa
        JOIN batch_sessions_attendance bsa ON sa.attendance_id = bsa.id
        JOIN master_sessions sess ON bsa.session_id = sess.id
        WHERE sess.batch_id = mb.id 
        AND sa.student_id = ms.id
        AND sa.status = 'present'
      ) AS attended_sessions

    FROM master_students ms
    INNER JOIN master_batches mb ON ms.batch_id = mb.id
    INNER JOIN master_tutors mt ON mb.tutor_id = mt.id
    WHERE ms.id = ?
      AND mt.id = ?
      AND ms.is_active = 1
      AND mb.is_active = 1
  `;

  const params = [studentId, tutorId];

  // Add branch filter if provided
  if (branchId) {
    sql += ` AND mb.branch_id = ?`;
    params.push(branchId);
  }

  const [rows] = await db.execute(sql, params);

  if (!rows.length) return null;

  const student = rows[0];

  // 🔹 Get Student's Sessions in this batch
  const [sessions] = await db.execute(
    `
    SELECT 
      ms.id,
      ms.session_date,
      ms.mode,
      ms.is_active,
      ms.created_at,
      
      -- Check attendance for this student
      CASE 
        WHEN sa.id IS NOT NULL AND sa.status = 'present' THEN 'present'
        WHEN sa.id IS NOT NULL AND sa.status = 'absent' THEN 'absent'
        ELSE 'not_marked'
      END AS attendance_status

    FROM master_sessions ms
    LEFT JOIN batch_sessions_attendance bsa ON bsa.session_id = ms.id
    LEFT JOIN student_attendance sa 
      ON sa.attendance_id = bsa.id 
      AND sa.student_id = ?
    WHERE ms.batch_id = ?
    ORDER BY ms.session_date DESC
    `,
    [studentId, student.batch_id]
  );

  return {
    student: student,
    sessions: sessions || []
  };
};

/**
 * GET STUDENT PROGRESS/STATS FOR TUTOR
 */
export const getTutorStudentStats = async (tutorId, studentId) => {
  const sql = `
    SELECT 
      ms.id,
      ms.student_name,
      mb.batch_name,
      COUNT(sess.id) AS total_sessions,
      SUM(CASE WHEN sa.status = 'present' THEN 1 ELSE 0 END) AS attended_sessions,
      SUM(CASE WHEN sa.status = 'absent' THEN 1 ELSE 0 END) AS absent_sessions,
      ROUND(
        (SUM(CASE WHEN sa.status = 'present' THEN 1 ELSE 0 END) / COUNT(sess.id)) * 100, 2
      ) AS attendance_percentage

    FROM master_students ms
    INNER JOIN master_batches mb ON ms.batch_id = mb.id
    INNER JOIN master_tutors mt ON mb.tutor_id = mt.id
    LEFT JOIN master_sessions sess ON sess.batch_id = mb.id
    LEFT JOIN batch_sessions_attendance bsa ON bsa.session_id = sess.id
    LEFT JOIN student_attendance sa ON sa.attendance_id = bsa.id AND sa.student_id = ms.id
    
    WHERE ms.id = ?
      AND mt.id = ?
      AND ms.is_active = 1
      AND mb.is_active = 1
    GROUP BY ms.id, mb.id
  `;

  const [rows] = await db.execute(sql, [studentId, tutorId]);
  return rows[0] || null;
};

/**
 * GET STUDENTS IN A SPECIFIC BATCH
 * Fetches all active students enrolled in a specific batch assigned to the tutor
 */
export const getTutorBatchStudents = async (tutorId, branchId, batchId) => {
  let sql = `
    SELECT 
      ms.id,
      ms.student_name,
      ms.email,
      ms.mobile_no,
      ms.gender,
      ms.batch_id,
      mb.batch_name,
      mb.level,
      ms.payment_status,
      ms.is_active,
      ms.created_at,
      
      -- Session Count
      (
        SELECT COUNT(*) 
        FROM master_sessions sess
        WHERE sess.batch_id = mb.id
      ) AS total_sessions,
      
      -- Attended Sessions Count
      (
        SELECT COUNT(DISTINCT sa.id)
        FROM student_attendance sa
        JOIN batch_sessions_attendance bsa ON sa.attendance_id = bsa.id
        JOIN master_sessions sess ON bsa.session_id = sess.id
        WHERE sess.batch_id = mb.id 
        AND sa.student_id = ms.id
        AND sa.status = 'present'
      ) AS attended_sessions

    FROM master_students ms
    INNER JOIN master_batches mb ON ms.batch_id = mb.id
    INNER JOIN master_tutors mt ON mb.tutor_id = mt.id
    WHERE mb.id = ?
      AND mt.id = ?
      AND ms.is_active = 1
      AND mb.is_active = 1
  `;

  const params = [batchId, tutorId];

  // Branch filter
  if (branchId) {
    sql += ` AND mb.branch_id = ?`;
    params.push(branchId);
  }

  sql += ` ORDER BY ms.created_at DESC`;

  const [rows] = await db.execute(sql, params);
  return rows;
};
