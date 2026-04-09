import Razorpay from "razorpay";
import crypto from "crypto";
import db from "../config/db.js";
import { PaymentLog } from "../models/paymentModel.js";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_TESTKEY_ID,
    key_secret: process.env.RAZORPAY_TESTKEY_SECRET
});

// Create Order
export const createOrder = async (req, res) => {
    try {
        const { student_id, batch_id, created_by } = req.body;

        // 1️⃣ Get batch price dynamically
        const [batchRows] = await db.execute(
            `SELECT fees FROM master_batches WHERE id = ? AND is_active = 1`,
            [batch_id]
        );

        if (!batchRows.length) {
            return res.status(404).json({ success: false, message: "Batch not found" });
        }

        const price = batchRows[0].fees;

        // 2️⃣ Create Razorpay order
        const options = {
            amount: price * 100, // in paise
            currency: "INR",
            receipt: `receipt_order_${Date.now()}`,
            payment_capture: 1
        };

        const order = await razorpay.orders.create(options);

        // 3️⃣ Save order in DB
        await PaymentLog.create({
            student_id,
            batch_id,
            price,
            payment_status: "created",
            razorpay_order_id: order.id,
            razorpay_payment_id: null,
            razorpay_signature: null,
            razorpay_payload: JSON.stringify(order),
            razorpay_response: null,
            created_by,
            updated_by: created_by
        });

        res.status(200).json({ success: true, order, price });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to create order" });
    }
};

// Verify Payment
export const verifyPayment = async (req, res) => {
    try {
        console.log("🔹 Verify API hit");

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            razorpay_response,
        } = req.body;

        console.log("🔹 Incoming Data:", {
            razorpay_order_id,
            razorpay_payment_id
        });

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        console.log("🔹 Generating signature...");

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_TESTKEY_SECRET)
            .update(body.toString())
            .digest("hex");

        console.log("🔹 Signature Generated");

        if (expectedSignature === razorpay_signature) {
            console.log("✅ Signature matched, updating DB...");

            await PaymentLog.updateStatus(
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature,
                "paid",
                JSON.stringify(razorpay_response)
            );

            console.log("✅ DB Updated");

            return res.status(200).json({
                success: true,
                message: "Payment verified successfully"
            });
        } else {
            console.log("❌ Signature mismatch");
            return res.status(400).json({
                success: false,
                message: "Payment verification failed"
            });
        }
    } catch (error) {
        console.error("Verify Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
};

// Get payment logs with student, batch and branch details
export const getPaymentLogs = async (req, res) => {
    try {
        const query = `
            SELECT pl.id, pl.student_id, pl.batch_id, pl.price, pl.payment_status, pl.created_at,
                   pl.razorpay_order_id, pl.razorpay_payment_id,
                   ms.student_name, ms.mobile_no AS student_mobile, ms.email AS student_email,
                   mb.batch_name, mb.level AS batch_level, mb.fees AS batch_fees,
                   br.branch_name
            FROM payment_logs pl
            LEFT JOIN master_students ms ON pl.student_id = ms.id
            LEFT JOIN master_batches mb ON pl.batch_id = mb.id
            LEFT JOIN master_branches br ON mb.branch_id = br.branch_id
            WHERE pl.is_active = 1
            ORDER BY pl.created_at DESC
        `;

        const [rows] = await db.execute(query);
        return res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error('GetPaymentLogs Error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch payment logs' });
    }
};