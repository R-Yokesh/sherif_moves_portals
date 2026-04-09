import db from "../config/db.js";

export const PaymentLog = {
    async create(data) {
        const {
            student_id,
            batch_id,
            price,
            payment_status,
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            razorpay_payload,
            razorpay_response,
            created_by,
            updated_by,
        } = data;

        const [result] = await db.execute(
            `INSERT INTO payment_logs 
      (student_id, batch_id, price, payment_status, razorpay_order_id, razorpay_payment_id, razorpay_signature, razorpay_payload, razorpay_response, is_active, created_by, updated_by, created_at, updated_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, NOW(), NOW())`,
            [
                student_id,
                batch_id,
                price,
                payment_status,
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature,
                razorpay_payload,
                razorpay_response,
                created_by,
                updated_by,
            ]
        );
        return result;
    },

    async updateStatus(order_id, payment_id, signature, status, response = null) {
        console.log("Updating order:", order_id);

        const [result] = await db.execute(
            `UPDATE payment_logs 
         SET payment_status = ?, 
             razorpay_payment_id = ?, 
             razorpay_signature = ?, 
             razorpay_response = ?, 
             updated_at = NOW() 
         WHERE razorpay_order_id = ?`,
            [status, payment_id, signature, response, order_id]
        );

        console.log("Rows affected:", result.affectedRows);

        return result;
    },

    async findByOrderId(order_id) {
        const [rows] = await db.execute(
            `SELECT * FROM payment_logs WHERE razorpay_order_id = ?`,
            [order_id]
        );
        return rows[0];
    }
};

