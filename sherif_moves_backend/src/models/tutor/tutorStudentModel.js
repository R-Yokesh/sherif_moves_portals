import db from "../../config/db.js";

const tutorStudentModel = {

  /**
   * GET STUDENT PROFILE FOR TUTOR
   * Returns: student info + attendance %
   * Validates the student belongs to the tutor's batch
   */
  getStudentProfile: async (tutorId, branchId, studentId) => {
    const [rows] = await db.query(
      `SELECT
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
    mb.start_date,
    mb.end_date,

    (
      SELECT COUNT(*)
      FROM master_sessions sess
      WHERE sess.batch_id = mb.id
        AND sess.is_active = 1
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
      /
      NULLIF(
        (
          SELECT COUNT(*)
          FROM master_sessions sess
          WHERE sess.batch_id = mb.id
            AND sess.is_active = 1
        ), 0
      ) * 100, 2
    ) AS attendance_percentage

  FROM master_students ms
  INNER JOIN master_batches mb ON ms.batch_id = mb.id
    AND mb.tutor_id = ?

  WHERE ms.id = ?
    AND ms.is_active = 1
    AND mb.is_active = 1
    ${branchId ? "AND mb.branch_id = ?" : ""}
  LIMIT 1`,
      branchId
        ? [tutorId, studentId, branchId]
        : [tutorId, studentId]
    );

    return rows[0] || null;
  },

  getStudentAssessmentHistory: async (tutorId, studentId) => {
    const [rows] = await db.query(
      `SELECT
        sas.student_id,
        sas.batch_id,
        mb.batch_name,

        sas.assessment_id,
        a.title AS assessment_title,

        -- ✅ Final stored values
        sas.average_rating AS average_rating,
        ROUND(sas.percentage, 0) AS score_percentage,

        DATE_FORMAT(sas.updated_at, '%d/%m/%Y') AS date

     FROM student_assessment_summaries sas

     INNER JOIN assessments a ON a.id = sas.assessment_id
     INNER JOIN master_batches mb ON mb.id = sas.batch_id
       AND mb.tutor_id = ?

     WHERE sas.student_id = ?
       AND sas.status = 'completed'
       AND mb.is_active = 1

     ORDER BY sas.updated_at DESC`,
    [tutorId, studentId]

    );

    return rows;
  },

  getStudentFeedbackLog: async (tutorId, studentId) => {
    const [rows] = await db.query(
      `SELECT
        f.id,
        mb.batch_name,
        DATE_FORMAT(f.created_at, '%d/%m/%Y') AS date,
        CONCAT(f.rating, '/5')                 AS rating,
        f.comments
      FROM student_feedback_logs f
      INNER JOIN master_batches mb ON mb.id = f.batch_id
      WHERE f.student_id = ?
        AND f.tutor_id   = ?
      ORDER BY f.created_at DESC`,
      [studentId, tutorId]
    );

    return rows;
  },
};

export default tutorStudentModel;