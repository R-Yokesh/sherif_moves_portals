import * as BranchPaymentModel from "../../models/BranchAdminModels/branchPaymentModel.js";
import response from "../../helper/Response.js";
import db from "../../config/db.js";
import Razorpay from "razorpay";
import crypto from "crypto";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_TESTKEY_ID,
    key_secret: process.env.RAZORPAY_TESTKEY_SECRET
});

/**
 * CREATE PAYMENT ORDER - BRANCH ADMIN
 * Create Razorpay order for student in their branch
 */
export const createOrder = async (req, res, next) => {
    try {
        const { student_id, batch_id } = req.body;
        const branch_id = req.user.branch_id;

        if (!student_id || !batch_id) {
            return response(req, res, "Create Order", false, 400, null, "Student ID and Batch ID are required");
        }

        // Verify student belongs to their branch
        const [studentRows] = await db.execute(
            `SELECT id FROM master_students WHERE id = ? AND branch_id = ? AND is_active = 1`,
            [student_id, branch_id]
        );

        if (!studentRows.length) {
            return response(req, res, "Create Order", false, 403, null, "Student not found in your branch");
        }

        // Verify batch belongs to their branch and get fees
        const [batchRows] = await db.execute(
            `SELECT fees FROM master_batches WHERE id = ? AND branch_id = ? AND is_active = 1`,
            [batch_id, branch_id]
        );

        if (!batchRows.length) {
            return response(req, res, "Create Order", false, 403, null, "Batch not found in your branch");
        }

        const price = batchRows[0].fees;

        // Create Razorpay order
        const options = {
            amount: price * 100, // in paise
            currency: "INR",
            receipt: `receipt_order_${Date.now()}`,
            payment_capture: 1
        };

        const order = await razorpay.orders.create(options);

        // Save order in DB
        await BranchPaymentModel.createPaymentLog({
            student_id,
            batch_id,
            price,
            payment_status: "created",
            razorpay_order_id: order.id,
            razorpay_payment_id: null,
            razorpay_signature: null,
            razorpay_payload: JSON.stringify(order),
            razorpay_response: null,
            created_by: req.user?.id,
            updated_by: req.user?.id
        });

        return response(req, res, "Create Order", true, 200, { order, price }, "Order created successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * VERIFY PAYMENT - BRANCH ADMIN
 * Verify Razorpay payment signature
 */
export const verifyPayment = async (req, res, next) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            razorpay_response,
        } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_TESTKEY_SECRET)
            .update(body.toString())
            .digest("hex");

        if (expectedSignature === razorpay_signature) {
            // Signature matched, update DB
            const [paymentRows] = await db.execute(
                `SELECT id FROM payment_logs WHERE razorpay_order_id = ?`,
                [razorpay_order_id]
            );

            if (paymentRows.length) {
                await db.execute(
                    `UPDATE payment_logs SET payment_status = ?, razorpay_payment_id = ?, razorpay_signature = ?, razorpay_response = ? WHERE razorpay_order_id = ?`,
                    ["paid", razorpay_payment_id, razorpay_signature, JSON.stringify(razorpay_response), razorpay_order_id]
                );
            }

            return response(req, res, "Verify Payment", true, 200, null, "Payment verified successfully");
        } else {
            return response(req, res, "Verify Payment", false, 400, null, "Invalid payment signature");
        }
    } catch (err) {
        next(err);
    }
};

/**
 * GET PAYMENT LOGS - BRANCH ADMIN
 * Shows only payment logs for students in their branch
 */
export const getPaymentLogs = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const data = await BranchPaymentModel.getPaymentLogsByBranch(branch_id);
        return response(req, res, "Fetch Payment Logs", true, 200, data, "Payment logs fetched successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * GET PAYMENT LOG BY ID - BRANCH ADMIN
 */
export const getPaymentLogById = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const data = await BranchPaymentModel.getPaymentLogById(req.params.id, branch_id);

        if (!data) {
            return response(req, res, "Fetch Payment Log", false, 404, null, "Payment log not found or unauthorized");
        }

        return response(req, res, "Fetch Payment Log", true, 200, data, "Payment log fetched successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * GET PAYMENT LOGS BY STUDENT - BRANCH ADMIN
 */
export const getPaymentLogsByStudent = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const student_id = req.params.studentId;

        const data = await BranchPaymentModel.getPaymentLogsByStudent(student_id, branch_id);
        return response(req, res, "Fetch Student Payment Logs", true, 200, data, "Payment logs fetched successfully");
    } catch (err) {
        next(err);
    }
};
