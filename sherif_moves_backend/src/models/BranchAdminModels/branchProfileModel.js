import db from "../../config/db.js";

// GET BRANCH ADMIN PROFILE
export const getProfile = async (userId) => {
  const sql = `
    SELECT ba.*, b.branch_name, b.location, r.role_name
    FROM branch_admins ba
    LEFT JOIN master_branches b ON ba.branch_id = b.branch_id
    LEFT JOIN roles r ON ba.role_id = r.id
    WHERE ba.id = ? AND ba.is_active = 1
  `;
  const [rows] = await db.execute(sql, [userId]);
  return rows[0];
};

// UPDATE BRANCH ADMIN PROFILE
export const updateProfile = async (userId, data) => {
  const sql = `
    UPDATE branch_admins 
    SET full_name = ?, email = ?, profile_image = ?
    WHERE id = ? AND is_active = 1
  `;
  const [result] = await db.execute(sql, [
    data.full_name,
    data.email,
    data.profile_image,
    userId
  ]);
  return result;
};

// CHECK EMAIL EXISTS (for update validation)
export const checkEmailExists = async (email, excludeUserId = null) => {
  let sql = `SELECT id FROM branch_admins WHERE email = ? AND is_active = 1`;
  const params = [email];

  if (excludeUserId) {
    sql += ` AND id != ?`;
    params.push(excludeUserId);
  }

  const [rows] = await db.execute(sql, params);
  return rows[0];
};
