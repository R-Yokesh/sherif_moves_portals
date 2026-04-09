import db from "../../config/db.js";

// CREATE PAYMENT LOG (Branch Admin - for their branch students)
export const createPaymentLog = async (data) => {
  const sql = `
    INSERT INTO payment_logs 
    (student_id, batch_id, price, payment_status, razorpay_order_id, razorpay_payment_id, razorpay_signature, razorpay_payload, razorpay_response, created_by, updated_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await db.execute(sql, [
    data.student_id,
    data.batch_id,
    data.price,
    data.payment_status,
    data.razorpay_order_id,
    data.razorpay_payment_id,
    data.razorpay_signature,
    data.razorpay_payload,
    data.razorpay_response,
    data.created_by,
    data.updated_by
  ]);

  return result.insertId;
};

// GET ALL PAYMENT LOGS FOR BRANCH
export const getPaymentLogsByBranch = async (branchId) => {
  const sql = `
    SELECT pl.*, ms.student_name, ms.email, mb.batch_name, br.branch_name
    FROM payment_logs pl
    INNER JOIN master_students ms ON pl.student_id = ms.id
    INNER JOIN master_batches mb ON pl.batch_id = mb.id
    INNER JOIN master_branches br ON mb.branch_id = br.branch_id
    WHERE mb.branch_id = ? AND ms.branch_id = ?
    ORDER BY pl.created_at DESC
  `;
  const [rows] = await db.execute(sql, [branchId, branchId]);
  return rows;
};

// GET PAYMENT LOG BY ID (Branch verified)
export const getPaymentLogById = async (id, branchId) => {
  const sql = `
    SELECT pl.*, ms.student_name, ms.email, mb.batch_name, br.branch_name
    FROM payment_logs pl
    INNER JOIN master_students ms ON pl.student_id = ms.id
    INNER JOIN master_batches mb ON pl.batch_id = mb.id
    INNER JOIN master_branches br ON mb.branch_id = br.branch_id
    WHERE pl.id = ? AND mb.branch_id = ? AND ms.branch_id = ?
  `;
  const [rows] = await db.execute(sql, [id, branchId, branchId]);
  return rows[0];
};

// GET PAYMENT LOGS BY STUDENT (Branch verified)
export const getPaymentLogsByStudent = async (studentId, branchId) => {
  const sql = `
    SELECT pl.*, mb.batch_name, br.branch_name
    FROM payment_logs pl
    INNER JOIN master_students ms ON pl.student_id = ms.id
    INNER JOIN master_batches mb ON pl.batch_id = mb.id
    INNER JOIN master_branches br ON mb.branch_id = br.branch_id
    WHERE ms.id = ? AND ms.branch_id = ? AND mb.branch_id = ?
    ORDER BY pl.created_at DESC
  `;
  const [rows] = await db.execute(sql, [studentId, branchId, branchId]);
  return rows;
};

// UPDATE PAYMENT STATUS
export const updatePaymentStatus = async (id, branchId, status, razorpayData) => {
  const sql = `
    UPDATE payment_logs 
    SET payment_status = ?, razorpay_payment_id = ?, razorpay_signature = ?, razorpay_response = ?
    WHERE id = ? AND id IN (
      SELECT pl.id FROM payment_logs pl
      INNER JOIN master_batches mb ON pl.batch_id = mb.id
      WHERE mb.branch_id = ?
    )
  `;
  const [result] = await db.execute(sql, [
    status,
    razorpayData.payment_id,
    razorpayData.signature,
    razorpayData.response,
    id,
    branchId
  ]);
  return result;
};
