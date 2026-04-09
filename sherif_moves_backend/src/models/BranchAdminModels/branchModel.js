import db from "../../config/db.js";

export const BranchModel = {
  create: async (data) => {
    const sql = `
      INSERT INTO master_branches
      (branch_name, location, contact_number, event_mode)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [
      data.branch_name,
      data.location,
      data.contact_number,
      data.event_mode
    ]);
    return result;
  },

  findAll: async () => {
    const [rows] = await db.execute(
      `SELECT * FROM master_branches WHERE is_active = 1 ORDER BY branch_id DESC`
    );
    return rows;
  },

  findAllByBranchId: async (branchId) => {
    const [rows] = await db.execute(
      `SELECT * FROM master_branches WHERE branch_id = ? AND is_active = 1`,
      [branchId]
    );
    return rows;
  },

  findById: async (id) => {
    const [rows] = await db.execute(
      `SELECT * FROM master_branches WHERE branch_id = ?`,
      [id]
    );
    return rows[0];
  },

  findByIdAndBranchId: async (id, branchId) => {
    const [rows] = await db.execute(
      `SELECT * FROM master_branches WHERE branch_id = ? AND is_active = 1`,
      [id]
    );
    return rows[0];
  },

  update: async (id, data) => {
    const sql = `
      UPDATE master_branches
      SET branch_name = ?, location = ?, contact_number = ?, event_mode = ?, is_active = ?
      WHERE branch_id = ?
    `;
    const [result] = await db.execute(sql, [
      data.branch_name,
      data.location,
      data.contact_number,
      data.event_mode,
      data.is_active,
      id
    ]);
    return result;
  },

  updateWithBranchCheck: async (id, branchId, data) => {
    const sql = `
      UPDATE master_branches
      SET branch_name = ?, location = ?, contact_number = ?, event_mode = ?, is_active = ?
      WHERE branch_id = ? AND branch_id = ?
    `;
    const [result] = await db.execute(sql, [
      data.branch_name,
      data.location,
      data.contact_number,
      data.event_mode,
      data.is_active,
      id,
      branchId
    ]);
    return result;
  },

  softDelete: async (id) => {
    const [result] = await db.execute(
      `UPDATE master_branches SET is_active = 0 WHERE branch_id = ?`,
      [id]
    );
    return result;
  },

  softDeleteWithBranchCheck: async (id, branchId) => {
    const [result] = await db.execute(
      `UPDATE master_branches SET is_active = 0 WHERE branch_id = ? AND branch_id = ?`,
      [id, branchId]
    );
    return result;
  }
};

export const getActiveBranchById = async (id) => {
  const [rows] = await db.execute(
    "SELECT * FROM master_branches WHERE branch_id = ? AND is_active = 1",
    [id]
  );
  return rows[0]; 
};
