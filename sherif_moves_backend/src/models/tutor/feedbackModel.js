import db from "../../config/db.js";

const feedbackModel = {
  // Create feedback
  createFeedback: async ({ student_id, tutor_id, batch_id, rating, comments }) => {
    const [result] = await db.query(
      `INSERT INTO student_feedback_logs 
      (student_id, tutor_id, batch_id, rating, comments) 
      VALUES (?, ?, ?, ?, ?)`,
      [student_id, tutor_id, batch_id, rating, comments]
    );

    return result.insertId;
  },

  // Get feedback list for a student
  getFeedbackByStudent: async (student_id) => {
    const [rows] = await db.query(
      `SELECT 
        f.id,
        b.batch_name,
        DATE_FORMAT(f.created_at, '%d/%m/%Y') AS date,
        CONCAT(f.rating, '/5') AS rating,
        f.comments
      FROM student_feedback_logs f
      JOIN master_batches b ON b.id = f.batch_id
      WHERE f.student_id = ?
      ORDER BY f.created_at DESC`,
      [student_id]
    );

    return rows;
  },
};

export default feedbackModel;