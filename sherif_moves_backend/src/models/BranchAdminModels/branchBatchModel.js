import db from "../../config/db.js";

/**
 * BRANCH ADMIN BATCH MODEL
 * All queries are filtered by branch_id
 */

// CREATE BATCH (for Branch Admin - only for their branch)
export const createBatch = async (data) => {
  const sql = `
    INSERT INTO master_batches 
    (branch_id, batch_name, level, frequency, selected_days, mode,
     start_date, end_date, start_time, end_time, tutor_id,
     duration, total_sessions, class_limit, fees, description,
     is_schedule_active, generated_until,
     is_active, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 1, ?)
  `;

  const [result] = await db.execute(sql, [
    data.branch_id,
    data.batch_name,
    data.level,
    data.frequency,
    data.selected_days ?? null,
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
    data.is_schedule_active ?? 1,
    data.created_by
  ]);

  return result.insertId;
};

// GET ALL BATCHES FOR BRANCH
export const getAllBatchesByBranch = async (branchId) => {
  const sql = `
    SELECT mb.*, b.branch_name 
    FROM master_batches mb 
    LEFT JOIN master_branches b ON mb.branch_id = b.branch_id 
    WHERE mb.branch_id = ? AND mb.is_active = 1
    ORDER BY mb.id DESC
  `;
  const [rows] = await db.execute(sql, [branchId]);
  return rows;
};

// GET BATCH BY ID (Branch Admin - verify branch ownership)
export const getBatchById = async (id, branchId) => {
  const sql = `
    SELECT mb.*, b.branch_name 
    FROM master_batches mb 
    LEFT JOIN master_branches b ON mb.branch_id = b.branch_id 
    WHERE mb.id = ? AND mb.branch_id = ? AND mb.is_active = 1
  `;
  const [rows] = await db.execute(sql, [id, branchId]);
  return rows[0];
};

// UPDATE BATCH (Branch Admin)
export const updateBatch = async (id, data, branchId) => {
  const sql = `
    UPDATE master_batches SET 
    batch_name=?, 
    level=?, 
    frequency=?, 
    selected_days=?, 
    mode=?, 
    start_date=?, 
    end_date=?, 
    start_time=?, 
    end_time=?, 
    tutor_id=?, 
    duration=?, 
    total_sessions=?, 
    class_limit=?, 
    fees=?, 
    description=?, 
    is_schedule_active=?,
    schedule_stopped_at=?,
    updated_by=?
    WHERE id = ? AND branch_id = ? AND is_active = 1
  `;

  const [result] = await db.execute(sql, [
    data.batch_name,
    data.level,
    data.frequency,
    data.selected_days ?? null,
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
    data.is_schedule_active ?? 1,
    data.schedule_stopped_at ?? null,
    data.updated_by,
    id,
    branchId
  ]);

  return result;
};

// DELETE BATCH (Soft delete)
export const deleteBatch = async (id, branchId, userId) => {
  const [result] = await db.execute(
    `UPDATE master_batches SET is_active = 0, updated_by = ? WHERE id = ? AND branch_id = ?`,
    [userId, id, branchId]
  );
  return result;
};

// GET BATCH DROPDOWN LIST (for Branch Admin)
export const getBatchDropdownList = async (branchId) => {
  const sql = `
    SELECT id, branch_id, batch_name, level 
    FROM master_batches 
    WHERE branch_id = ? AND is_active = 1
    ORDER BY batch_name ASC
  `;
  const [rows] = await db.execute(sql, [branchId]);
  return rows;
};

// GET STUDENTS IN BATCH (for showing in batch details)
export const getStudentsInBatch = async (batchId, branchId) => {
  const sql = `
    SELECT s.* 
    FROM master_students s
    INNER JOIN master_batches mb ON s.batch_id = mb.id
    WHERE s.batch_id = ? AND mb.branch_id = ? AND s.is_active = 1
    ORDER BY s.student_name ASC
  `;
  const [rows] = await db.execute(sql, [batchId, branchId]);
  return rows;
};

// GET AVAILABLE STUDENTS FOR BATCH (not enrolled in this batch)
export const getAvailableStudentsForBatch = async (branchId, excludeBatchId = null) => {
  let sql = `
    SELECT DISTINCT s.id, s.student_name, s.email, s.mobile_no, s.batch_id, b.batch_name
    FROM master_students s
    LEFT JOIN master_batches b ON s.batch_id = b.id
    WHERE s.branch_id = ? AND s.is_active = 1
  `;
  const params = [branchId];

  if (excludeBatchId) {
    sql += ` AND s.batch_id != ?`;
    params.push(excludeBatchId);
  }

  sql += ` ORDER BY s.student_name ASC`;
  const [rows] = await db.execute(sql, params);
  return rows;
};

// CHECK IF BATCH BELONGS TO BRANCH (validation helper)
export const checkBatchBelongsToBranch = async (batchId, branchId) => {
  const sql = `
    SELECT b.* 
    FROM master_batches b
    WHERE b.id = ? AND b.branch_id = ? AND b.is_active = 1
  `;
  const [rows] = await db.execute(sql, [batchId, branchId]);
  return rows[0];
};

// CHECK DUPLICATE BATCH NAME IN BRANCH
export const checkDuplicateBatchName = async (batchName, branchId, excludeId = null) => {
  let sql = `SELECT id FROM master_batches WHERE batch_name = ? AND branch_id = ? AND is_active = 1`;
  const params = [batchName, branchId];

  if (excludeId) {
    sql += ` AND id != ?`;
    params.push(excludeId);
  }

  const [rows] = await db.execute(sql, params);
  return rows[0];
};
