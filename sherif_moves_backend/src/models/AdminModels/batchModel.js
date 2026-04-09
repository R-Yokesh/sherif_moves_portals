import db from "../../config/db.js";

// CREATE
export const createBatch = async (data) => {

  const sql = `
    INSERT INTO master_batches 
    (branch_id, batch_name, level, frequency, selected_days, mode,
     start_date, end_date, start_time, end_time, tutor_id,
     duration, total_sessions, class_limit, fees, description,
     is_schedule_active, generated_until,
     is_active, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NULL, 1, ?)
  `;

  const [result] = await db.execute(sql, [
    data.branch_id ?? null,
    data.batch_name ?? null,
    data.level ?? null,
    data.frequency ?? null,
    data.selected_days ?? null,
    data.mode ?? null,
    data.start_date ?? null,
    data.end_date ?? null,
    data.start_time ?? null,
    data.end_time ?? null,
    data.tutor_id ?? null,
    data.duration ?? null,
    data.total_sessions ?? 0,
    data.class_limit ?? 0,
    data.fees ?? 0,
    data.description ?? null,
    data.created_by ?? null,
  ]);

  return result.insertId;
};

// GET ALL
export const getAllBatches = async (branchId = null) => {
  let sql = `SELECT mb.*, b.branch_name FROM master_batches mb 
             LEFT JOIN master_branches b ON mb.branch_id = b.branch_id 
             WHERE mb.is_active = 1`;
  const params = [];
  if (branchId) { sql += ` AND mb.branch_id = ?`; params.push(branchId); }
  sql += ` ORDER BY mb.id DESC`;
  const [rows] = await db.execute(sql, params);
  return rows;
};

// GET BY ID
export const getBatchById = async (id, branchId = null) => {
  // 1️⃣ Fetch Batch + Tutor Name
let batchSql = `
  SELECT 
    b.*, 
    t.tutor_name,
    (
      SELECT COUNT(*)
      FROM master_students ms
      WHERE ms.batch_id = b.id
        AND ms.is_active = 1
    ) AS student_count
  FROM master_batches b
  LEFT JOIN master_tutors t ON t.id = b.tutor_id
  WHERE b.id = ? AND b.is_active = 1
`;

  const batchParams = [id];

  if (branchId) {
    batchSql += ` AND b.branch_id = ?`;
    batchParams.push(branchId);
  }

  const [batchRows] = await db.execute(batchSql, batchParams);

  if (!batchRows.length) {
    return null;
  }

  const batch = batchRows[0];

  // 2️⃣ Fetch Sessions
  const [sessionRows] = await db.execute(
    `
    SELECT 
      id, 
      batch_id, 
      session_date, 
      start_time, 
      end_time, 
      status
    FROM master_sessions
    WHERE batch_id = ? 
    AND is_active = 1 
    ORDER BY session_date ASC, start_time ASC
    `,
    [id]
  );

  // 3️⃣ Return Structured Data
  return {
    batch: batch,
    sessions: sessionRows || []
  };
};

export const findByName = async (batch_name, branch_id, excludeId = null) => {

  let sql = `
    SELECT id FROM master_batches
    WHERE batch_name = ?
    AND branch_id = ?
    AND is_active = 1
  `;

  const params = [batch_name, branch_id];

  if (excludeId) {
    sql += " AND id != ?";
    params.push(excludeId);
  }

  const [rows] = await db.execute(sql, params);

  return rows.length > 0;
};

export const deleteBatchSessionsFromDate = async (batchId, fromDate) => {
  await db.execute(
    `DELETE FROM master_sessions
         WHERE batch_id = ?
         AND session_date >= ?`,
    [batchId, fromDate]
  );
};

// UPDATE
export const updateBatch = async (id, data) => {
  const sql = `
    UPDATE master_batches SET 
    branch_id=?, batch_name=?, level=?, frequency=?, selected_days=?, mode=?, 
    start_date=?, end_date=?, start_time=?, end_time=?, tutor_id=?, 
    duration=?, total_sessions=?, class_limit=?, fees=?, description=?, 
    is_schedule_active=?, schedule_stopped_at=?, updated_by=?
    WHERE id = ? AND is_active = 1
  `;

  const [result] = await db.execute(sql, [
    data.branch_id,
    data.batch_name,
    data.level,
    data.frequency,
    data.selected_days,
    data.mode,
    data.start_date,
    data.end_date,
    data.start_time,
    data.end_time,
    data.tutor_id,
    data.duration,
    data.total_sessions,
    data.class_limit,
    data.fees,
    data.description,
    data.is_schedule_active,
    data.schedule_stopped_at,
    data.updated_by,
    id
  ]);

  return result;
};

// DELETE (Soft delete)
export const deleteBatch = async (id, userId) => {
  const [result] = await db.execute(
    `UPDATE master_batches SET is_active = 0, updated_by = ? WHERE id = ?`,
    [userId, id]
  );
  return result;
};

// GET DROPDOWN
export const getBatchDropdownList = async (branchId = null) => {
  let sql = `SELECT id, branch_id, batch_name, level FROM master_batches WHERE is_active = 1`;
  const params = [];
  if (branchId) { sql += ` AND branch_id = ?`; params.push(branchId); }
  sql += ` ORDER BY batch_name ASC`;
  const [rows] = await db.execute(sql, params);
  return rows;
};