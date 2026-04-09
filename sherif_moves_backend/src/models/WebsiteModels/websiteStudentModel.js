import db from "../../config/db.js";

// CREATE STUDENT
export const webCreateStudent = async (data) => {
  const sql = `
    INSERT INTO master_students 
    (
      student_name,
      gender,
      mobile_no,
      email,
      password,
      original_password,
      batch_id,
      branch_id,
      payment_status,
      parental_number,
      address,
      how_did_you_find_us,
      date_of_birth,
      age,
      experience,
      level,
      is_active,
      created_by
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?,  ?, ?, ?, ?, ?, ?, 1, ?)
  `;

  const [result] = await db.execute(sql, [
    data.student_name,
    data.gender,
    data.mobile_no,
    data.email,
    data.password,
    data.original_password,
    data.batch_id,
    data.branch_id,
    data.payment_status,
    data.parental_number,
    data.address,
    data.how_did_you_find_us,
    data.date_of_birth,
    data.age,          
    data.experience, 
    data.level,  
    data.created_by,
  ]);

  return result.insertId;
};

// Get Student by ID
export const webGetStudentById = async (id) => {
  const sql = `
    SELECT 
      ms.id,
      ms.student_name,
      ms.gender,
      ms.mobile_no,
      ms.email,
      ms.batch_id,
      ms.branch_id,
      ms.payment_status,
      ms.parental_number,
      ms.address,
      ms.how_did_you_find_us,
      ms.date_of_birth,
      ms.age,
      ms.experience,
      ms.is_active,
      ms.created_at,
      mb.batch_name,
      mb.level,
      mb.frequency,
      mb.fees,
      mbr.branch_name
    FROM master_students ms
    LEFT JOIN master_batches mb ON ms.batch_id = mb.id
    LEFT JOIN master_branches mbr ON ms.branch_id = mbr.branch_id
    WHERE ms.id = ? AND ms.is_active = 1
  `;

  const [rows] = await db.execute(sql, [id]);
  return rows.length ? rows[0] : null;
};

// CHECK FOR DUPLICATES
export const checkDuplicate = async (email, mobile_no, excludeId = null) => {
  let sql = `
    SELECT * FROM master_students 
    WHERE (email = ? OR mobile_no = ?) 
    AND is_active = 1
  `;
  const params = [email, mobile_no];
  if (excludeId) {
    sql += ` AND id != ?`;
    params.push(excludeId);
  }
  const [rows] = await db.execute(sql, params);
  return rows[0];
};

// FIND STUDENT BY EMAIL
export const webFindStudentByEmail = async (email) => {
  const sql = `
    SELECT 
      s.id,
      s.student_name,
      s.email,
      s.mobile_no,
      s.branch_id,
      s.batch_id,
      s.payment_status,

      b.batch_name,
      b.fees,

      br.branch_name,

      CASE 
        WHEN s.batch_id IS NOT NULL AND s.payment_status = 'Paid' THEN 1
        ELSE 0
      END AS is_assigned

    FROM master_students s

    LEFT JOIN master_batches b 
      ON b.id = s.batch_id

    LEFT JOIN master_branches br 
      ON br.branch_id = s.branch_id  -- ✅ FIXED HERE

    WHERE s.email = ?
      AND s.is_active = 1

    LIMIT 1
  `;

  const [rows] = await db.execute(sql, [email]);

  if (!rows.length) return null;

  const row = rows[0];

  return {
    id: row.id,
    student_name: row.student_name,
    email: row.email,
    mobile_no: row.mobile_no,
    payment_status: row.payment_status,
    is_assigned: row.is_assigned,

    branch: {
      id: row.branch_id,
      name: row.branch_name || null,
    },

    batch: row.batch_id
      ? {
          id: row.batch_id,
          name: row.batch_name,
          fees: row.fees,
        }
      : null,
  };
};

export const getBatchById = async (batch_id) => {

  const sql = `
    SELECT id, start_date, end_date
    FROM master_batches
    WHERE id = ?
    AND is_active = 1
  `;

  const [rows] = await db.execute(sql, [batch_id]);

  return rows[0];
};

// ENROLL EXISTING STUDENT
export const webEnrollStudent = async (student_id, batch_id, branch_id) => {

  const sql = `
    UPDATE master_students
    SET 
      batch_id = ?,
      branch_id = ?,
      payment_status = 'Pending'
    WHERE id = ?
    AND is_active = 1
  `;

  const [result] = await db.execute(sql, [
    batch_id,
    branch_id,
    student_id
  ]);

  return result;
};