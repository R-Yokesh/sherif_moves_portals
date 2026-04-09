import db from "../../config/db.js";
import bcrypt from "bcryptjs";

const User = {
  findByEmail: async (email) => {
    const [rows] = await db.query(
      `SELECT u.*, r.role_name
       FROM users u
       JOIN user_roles r ON r.id = u.role_id
       WHERE u.email = ? AND u.is_active = 1`,
      [email]
    );
    return rows[0];
  },

  create: async ({ email, password, role_id, ref_id }) => {
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `INSERT INTO users (email, password, role_id, ref_id, is_active)
       VALUES (?, ?, ?, ?, 1)`,
      [email, hashedPassword, role_id, ref_id]
    );

    return {
      id: result.insertId,
      email,
      role_id,
      ref_id
    };
  }
};

export default User;
