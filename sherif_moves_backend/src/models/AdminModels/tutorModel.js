import db from "../../config/db.js";

// Make sure 'export' is present
export const createTutor = async (tutorData, availability) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const tutorSql = `
      INSERT INTO master_tutors
      (tutor_name, email, password, contact_number, branch_id, is_active, created_by)
      VALUES (?, ?, ?, ?, ?, 1, ?)
    `;

    const [tutorResult] = await conn.execute(tutorSql, [
      tutorData.tutor_name,
      tutorData.email,
      tutorData.password,
      tutorData.contact_number,
      tutorData.branch_id,
      tutorData.created_by
    ]);

    const tutorId = tutorResult.insertId;

    if (availability && availability.length > 0) {
      const availSql = `
        INSERT INTO tutor_availability
        (tutor_id, mode, availability_start_date, availability_end_date,
         day_name, start_time, end_time, is_enabled)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      for (const slot of availability) {
        await conn.execute(availSql, [
          tutorId,
          slot.mode,
          slot.availability_start_date,
          slot.availability_end_date,
          slot.day_name,
          slot.start_time || null,
          slot.end_time || null,
          slot.is_enabled ? 1 : 0
        ]);
      }
    }

    await conn.commit();
    return tutorId;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

export const findByEmail = async (email) => {
  const [rows] = await db.execute(
    `SELECT *, 2 AS role_id FROM master_tutors WHERE email = ? AND is_active = 1`,
    [email]
  );
  return rows[0];
};

export const getTutorById = async (id) => {
  const [rows] = await db.execute(
    `SELECT t.*, br.branch_name
     FROM master_tutors t
     LEFT JOIN master_branches br ON t.branch_id = br.branch_id
     WHERE t.id = ? AND t.is_active = 1`,
    [id]
  );

  const tutor = rows[0];
  if (!tutor) return null;

  const [availability] = await db.execute(
    `SELECT id, mode, availability_start_date, availability_end_date,
            day_name, start_time, end_time, is_enabled
     FROM tutor_availability
     WHERE tutor_id = ?
     ORDER BY FIELD(
       day_name,
       'Monday','Tuesday','Wednesday',
       'Thursday','Friday','Saturday','Sunday'
     )`,
    [id]
  );

  const [assignedBatches] = await db.execute(
    `SELECT mb.id, mb.branch_id, mb.batch_name, mb.level, mb.frequency,
            mb.total_sessions, mb.start_date, mb.end_date,
            mb.tutor_id, mb.is_active,
            br.branch_name AS batch_branch_name
     FROM master_batches mb
     LEFT JOIN master_branches br ON mb.branch_id = br.branch_id
     WHERE mb.tutor_id = ? AND mb.is_active = 1
     ORDER BY mb.id DESC`,
    [id]
  );

  const [sessions] = await db.execute(
    `SELECT ms.id, ms.batch_id, ms.session_date,
            ms.start_time, ms.end_time, ms.mode,
            ms.status, ms.is_active,
            ms.recording_url, ms.video_id,
            mb.batch_name,
            mb.level AS batch_level,
            mb.branch_id AS batch_branch_id,
            muv.video_title,
            muv.video_url,
            muv.thumbnail_url,
            muv.description AS video_description,
            muv.duration AS video_duration
     FROM master_sessions ms
     INNER JOIN master_batches mb ON ms.batch_id = mb.id
     LEFT JOIN master_upload_videos muv
       ON ms.video_id = muv.id
       AND muv.is_active = 1
     WHERE ms.tutor_id = ? AND ms.is_active = 1
     ORDER BY ms.session_date DESC, ms.start_time DESC`,
    [id]
  );

  return {
    ...tutor,
    availability,
    assigned_batches: assignedBatches,
    sessions,
  };
};

export const updatePassword = async (id, hashedPassword) => {
  const [result] = await db.execute(
    `UPDATE master_tutors SET password = ? WHERE id = ?`,
    [hashedPassword, id]
  );
  return result;
};

/**
 * GET ALL TUTORS (for Admin - no filtering)
 */
export const getAllTutors = async () => {
  const sql = `
    SELECT t.*, br.branch_name
    FROM master_tutors t
    LEFT JOIN master_branches br ON t.branch_id = br.branch_id
    WHERE t.is_active = 1
    ORDER BY t.id DESC
  `;
  const [rows] = await db.execute(sql);
  return rows;
};

export const getAvailableTutorsAll = async () => {
  const sql = `
    SELECT 
      t.id,
      t.branch_id,
      t.tutor_name,
      t.contact_number,
      t.email,
      t.is_active,
      br.branch_name
    FROM master_tutors t
    LEFT JOIN master_branches br ON t.branch_id = br.branch_id
    WHERE t.is_active = 1
    ORDER BY t.id DESC
  `;
  
  const [rows] = await db.execute(sql);
  return rows;
};

/**
 * GET ALL TUTORS IN A BRANCH (for Branch Admin - filtered by branch)
 */
export const getTutorsByBranch = async (branchId) => {
  const sql = `
    SELECT t.*, br.branch_name
    FROM master_tutors t
    LEFT JOIN master_branches br ON t.branch_id = br.branch_id
    WHERE t.branch_id = ? AND t.is_active = 1
    ORDER BY t.id DESC
  `;
  const [rows] = await db.execute(sql, [branchId]);
  return rows;
};

/**
 * UPDATE TUTOR BASIC INFO (Admin)
 */
export const updateTutor = async (id, updateData) => {
  const sql = `
    UPDATE master_tutors 
    SET 
      tutor_name = ?, 
      contact_number = ?, 
      email = ?,
      updated_by = ?
    WHERE id = ?
  `;

  const [result] = await db.execute(sql, [
    updateData.tutor_name,
    updateData.contact_number,
    updateData.email,
    updateData.updated_by,
    id,
  ]);

  return result;
};

/**
 * SOFT DELETE TUTOR (Admin)
 */
export const deleteTutor = async (id, userId) => {
  const [result] = await db.execute(
    `UPDATE master_tutors SET is_active = 0, updated_by = ? WHERE id = ?`,
    [userId, id]
  );
  return result;
};