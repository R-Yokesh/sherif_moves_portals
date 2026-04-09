import db from "../../config/db.js";

const tutorProfileModel = {
  // Basic info from master_tutors
  getBasicInfo: async (tutor_id) => {
    const [rows] = await db.query(
      `SELECT
        id,
        tutor_name,
        contact_number,
        email,
        is_active,
        created_at
      FROM master_tutors
      WHERE id = ? AND is_active = 1
      LIMIT 1`,
      [tutor_id]
    );
    return rows[0];
  },

  // Availability schedule from tutor_availability
  getAvailability: async (tutor_id) => {
    const [rows] = await db.query(
      `SELECT
        mode,
        availability_start_date,
        availability_end_date,
        day_name,
        start_time,
        end_time,
        is_enabled
      FROM tutor_availability
      WHERE tutor_id = ?
      ORDER BY FIELD(
        day_name,
        'Monday','Tuesday','Wednesday',
        'Thursday','Friday','Saturday','Sunday'
      )`,
      [tutor_id]
    );
    return rows;
  },

  getAssignedBatches: async (tutor_id) => {
    const [rows] = await db.query(
      `SELECT
        id,
        batch_name,
        total_sessions,
        level,
        frequency,
        start_date,
        end_date,
        is_active
      FROM master_batches
      WHERE tutor_id = ? AND is_active = 1`,
      [tutor_id]
    );
    return rows;
  },
};

export default tutorProfileModel;