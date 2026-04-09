import db from "../../config/db.js";

// check email exists
export const findByEmail = async (email) => {
  const [rows] = await db.execute(
    `SELECT 
        ba.id,
        ba.email,
        ba.password,
        ba.branch_id,
        ba.is_active,
        mb.branch_name
     FROM branch_admin_master ba
     LEFT JOIN master_branches mb 
        ON ba.branch_id = mb.branch_id
     WHERE ba.email = ?`,
    [email]
  );

  return rows;
};

// create branch admin
export const createBranchAdmin = async (data) => {
  const sql = `
    INSERT INTO branch_admin_master
    (full_name, email, password, branch_id, role, is_active, created_by)
    VALUES (?, ?, ?, ?, 0, 1, 0)
  `;
  const [result] = await db.execute(sql, [
    data.full_name,
    data.email,
    data.password,
    data.branch_id
  ]);

  return result.insertId;
};

export const getActiveAdminByEmail = async (email) => {
  const [rows] = await db.execute(
    `SELECT id, full_name, email, password, role, branch_id
     FROM branch_admin_master
     WHERE email = ? AND is_active = 1`,
    [email]
  );
  return rows[0];
};
// Get all branch admins
export const getAllBranchAdmins = async (role_id, branch_id) => {
  let sql = `
    SELECT 
      ba.id, 
      ba.full_name, 
      ba.email, 
      ba.branch_id, 
      ba.is_active, 
      mb.branch_name,
      mb.location,
      ur.role_name
    FROM branch_admin_master ba
    LEFT JOIN user_roles ur ON ba.role = ur.id
    LEFT JOIN master_branches mb ON ba.branch_id = mb.branch_id
  `;

  const params = [];

  // ✅ ROLE-BASED FILTER
  if (Number(role_id) === 4) {
    sql += ` WHERE ba.branch_id = ?`;
    params.push(branch_id);
  }

  sql += ` ORDER BY ba.created_at DESC`;

  const [rows] = await db.execute(sql, params);

  return rows;
};

// Get branch admins by branch_id
export const getBranchAdminsByBranchId = async (branchId) => {
  const sql = `
    SELECT 
      ba.id, 
      ba.full_name, 
      ba.email, 
      ba.branch_id, 
      ba.is_active, 
      mb.branch_name,
      mb.location,
      ur.role_name
    FROM branch_admin_master ba
    LEFT JOIN user_roles ur ON ba.role = ur.id
    LEFT JOIN master_branches mb ON ba.branch_id = mb.branch_id
    WHERE ba.branch_id = ? AND ba.is_active = 1
    ORDER BY ba.created_at DESC
  `;
  
  const [rows] = await db.execute(sql, [branchId]);
  return rows;
};

// Get branch admin by ID
export const getBranchAdminById = async (id) => {
  const sql = `
    SELECT 
      ba.id, 
      ba.full_name, 
      ba.email, 
      ba.branch_id, 
      ba.is_active, 
      mb.branch_name,
      mb.location,
      ur.role_name,
      ba.created_at
    FROM branch_admin_master ba
    LEFT JOIN user_roles ur ON ba.role = ur.id
    LEFT JOIN master_branches mb ON ba.branch_id = mb.branch_id
    WHERE ba.id = ? AND ba.is_active = 1
  `;
  
  const [rows] = await db.execute(sql, [id]);
  return rows[0];
};