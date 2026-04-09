import db from "../../config/db.js";

// GET ALL
export const webGetAllBatches = async (branchId = null, mode = null) => {
  let sql = `
    SELECT 
      mb.*, 
      b.branch_name,
      t.tutor_name
    FROM master_batches mb 
    LEFT JOIN master_branches b 
      ON mb.branch_id = b.branch_id
    LEFT JOIN master_tutors t
      ON mb.tutor_id = t.id
    WHERE mb.is_active = 1
  `;

  const params = [];

  if (branchId) {
    sql += ` AND mb.branch_id = ?`;
    params.push(branchId);
  }

  if (mode) {
    sql += ` AND mb.mode = ?`;
    params.push(mode);
  }

  sql += ` ORDER BY mb.id DESC`;

  const [rows] = await db.execute(sql, params);
  return rows;
};


// GET BY ID
export const webGetBatchById = async (id, branchId = null) => {
  let sql = `
    SELECT 
      mb.*, 
      b.branch_name,
      t.tutor_name
    FROM master_batches mb
    LEFT JOIN master_branches b 
      ON mb.branch_id = b.branch_id
    LEFT JOIN master_tutors t
      ON mb.tutor_id = t.id
    WHERE mb.id = ? 
      AND mb.is_active = 1
  `;

  const params = [id];

  if (branchId) {
    sql += ` AND mb.branch_id = ?`;
    params.push(branchId);
  }

  const [rows] = await db.execute(sql, params);
  return rows[0]; // if not matched, returns undefined
};

// GET DROPDOWN
export const webGetBatchDropdownList = async (branchId = null) => {
  let sql = `SELECT id, branch_id, batch_name, level FROM master_batches WHERE is_active = 1`;
  const params = [];
  if (branchId) {
    sql += ` AND branch_id = ?`;
    params.push(branchId);
  }
  sql += ` ORDER BY batch_name ASC`;
  const [rows] = await db.execute(sql, params);
  return rows;
};
