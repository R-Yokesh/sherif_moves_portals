import db from "../../config/db.js";

const studentPaymentModel = {
  getStudentPayments: async (student_id, filters) => {
    let query = `
      SELECT 
        pl.id,
        pl.student_id,
        pl.batch_id,
        mb.batch_name,
        pl.branch_id,
        br.branch_name,
        pl.price AS amount,
        pl.subscription_plan,
        pl.payment_status,
        pl.payment_mode,
        pl.next_billing_at,
        pl.created_at
      FROM payment_logs pl
      LEFT JOIN master_batches mb ON mb.id = pl.batch_id
      LEFT JOIN master_branches br ON br.branch_id = pl.branch_id
      WHERE pl.student_id = ?
      AND pl.is_active = 1
    `;

    const values = [student_id];

    //Filter: payment_status
    if (filters.payment_status) {
      query += ` AND pl.payment_status = ?`;
      values.push(filters.payment_status);
    }

    // Filter: date range
    if (filters.start_date && filters.end_date) {
      query += ` AND DATE(pl.created_at) BETWEEN ? AND ?`;
      values.push(filters.start_date, filters.end_date);
    }

    query += ` ORDER BY pl.created_at DESC`;

    const [rows] = await db.query(query, values);
    return rows;
  },
};

export default studentPaymentModel;