import Razorpay from 'razorpay';
import crypto from 'crypto';
import db from '../config/db.js';
import response from '../helper/Response.js';
import logger from '../utils/logger.js';
import { sendStudentWelcomeEmail } from '../config/emailConfig.js';

const razorpay = new Razorpay({
    key_id:     process.env.RAZORPAY_TESTKEY_ID,
    key_secret: process.env.RAZORPAY_TESTKEY_SECRET
});

/* ──────────────────────────────────────────────────────────
   IST DATE HELPERS
   ────────────────────────────────────────────────────────── */
const OFFSET_MS   = 5.5 * 60 * 60 * 1000;
const toISTDate   = (date) => new Date(new Date(date).getTime() + OFFSET_MS);
const toMySQLDate = (date) => toISTDate(date).toISOString().split('T')[0];

/* ──────────────────────────────────────────────────────────
   WEBHOOK LOG HELPER
   ────────────────────────────────────────────────────────── */
const logWebhook = async ({
    source,
    eventType,
    channelName  = null,
    referenceId  = null,
    payload,
    status       = 'received',
    errorMessage = null,
    ipAddress    = null
}) => {
    try {
        await db.query(
            `INSERT INTO webhook_logs
             (source, event_type, channel_name, reference_id,
              payload, status, error_message, ip_address)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                source,
                String(eventType),
                channelName,
                referenceId,
                JSON.stringify(payload),
                status,
                errorMessage,
                ipAddress
            ]
        );
    } catch (e) {
        logger.warn(`logWebhook insert failed: ${e.message}`);
    }
};

/* ══════════════════════════════════════════════════════════
   CREATE SUBSCRIPTION
   ══════════════════════════════════════════════════════════ */
export const createSubscription = async (req, res) => {
    try {
        const { student_id, batch_id, branch_id, plan_type } = req.body;

        if (!student_id || !batch_id || !branch_id || !plan_type) {
            return response(req, res, 'Create Subscription', false, 400, null,
                'student_id, batch_id, branch_id and plan_type are required');
        }

        if (!['monthly', 'quarterly', 'annual'].includes(plan_type)) {
            return response(req, res, 'Create Subscription', false, 400, null, 'Invalid plan type');
        }

        /* ── 1. ONE ACTIVE BATCH RULE ─────────────────────────
           A student can only be in one active batch at a time.
           Check if they already have a paid active enrollment
           in ANY batch (not just this one).
        ──────────────────────────────────────────────────────── */
        const [activeEnrollment] = await db.execute(
            `SELECT pl.id, pl.batch_id, mb.batch_name
             FROM payment_logs pl
             INNER JOIN master_batches mb ON pl.batch_id = mb.id
             WHERE pl.student_id = ?
               AND pl.payment_status = 'paid'
               AND pl.is_active = 1
               AND pl.batch_id != ?
             LIMIT 1`,
            [student_id, batch_id]
        );

        if (activeEnrollment.length) {
            return response(req, res, 'Create Subscription', false, 400, null,
                `You are already enrolled in "${activeEnrollment[0].batch_name}". Complete or exit that batch before joining a new one.`);
        }

        /* ── 2. CHECK EXISTING RECORD FOR THIS BATCH ─────────── */
        const [existing] = await db.execute(
            `SELECT * FROM payment_logs
             WHERE student_id = ? AND batch_id = ? AND is_active = 1
             ORDER BY id DESC LIMIT 1`,
            [student_id, batch_id]
        );

        if (existing.length) {
            const record = existing[0];

            if (record.payment_status === 'paid') {
                return response(req, res, 'Create Subscription', false, 400, null,
                    'You are already enrolled in this batch');
            }

            if (record.payment_status === 'pending') {
                try {
                    const subDetails = await razorpay.subscriptions.fetch(
                        record.razorpay_subscription_id
                    );

                    if (['created', 'authenticated', 'active'].includes(subDetails.status)) {
                        return response(req, res, 'Create Subscription', true, 200, {
                            subscription_id: record.razorpay_subscription_id,
                            razorpay_key:    process.env.RAZORPAY_TESTKEY_ID,
                            retry:           true
                        }, 'Resume pending payment');
                    }

                    if (['cancelled', 'completed'].includes(subDetails.status)) {
                        await db.execute(
                            `UPDATE payment_logs SET is_active = 0 WHERE id = ?`,
                            [record.id]
                        );
                    }
                } catch (err) {
                    logger.warn(`Subscription fetch failed: ${err.message}`);
                    await db.execute(
                        `UPDATE payment_logs SET is_active = 0 WHERE id = ?`,
                        [record.id]
                    );
                }
            }

            if (['failed', 'cancelled'].includes(record.payment_status)) {
                await db.execute(
                    `UPDATE payment_logs SET is_active = 0 WHERE id = ?`,
                    [record.id]
                );
            }
        }

        /* ── 3. FETCH BATCH ───────────────────────────────────── */
        const [batchRows] = await db.execute(
            `SELECT fees, batch_name, class_limit, start_date, end_date
             FROM master_batches WHERE id = ? AND is_active = 1`,
            [batch_id]
        );

        if (!batchRows.length) {
            return response(req, res, 'Create Subscription', false, 404, null, 'Batch not found');
        }

        const { fees, batch_name, class_limit, start_date, end_date } = batchRows[0];

        if (!start_date || !end_date) {
            return response(req, res, 'Create Subscription', false, 400, null,
                'Batch dates not configured properly');
        }

        /* ── 4. CLASS LIMIT CHECK ─────────────────────────────── */
        const [activeStudents] = await db.execute(
            `SELECT COUNT(DISTINCT student_id) as total
             FROM payment_logs
             WHERE batch_id = ? AND payment_status = 'paid' AND is_active = 1`,
            [batch_id]
        );

        if (activeStudents[0].total >= class_limit) {
            return response(req, res, 'Create Subscription', false, 400, null,
                'Batch limit reached. Enrollment closed.');
        }

        /* ── 5. CALCULATE SUBSCRIPTION DURATION ──────────────────
           KEY FIX: If re-enrolling after cancellation/skip,
           subscription starts from TODAY (current month),
           not from the original batch start date.
           Skipped months are NOT payable — only current month forward.
        ──────────────────────────────────────────────────────────── */
        const batchEnd = new Date(toMySQLDate(end_date) + 'T23:59:59+05:30');

        // Check if this student previously cancelled from this batch
        const [prevRecord] = await db.execute(
            `SELECT id FROM payment_logs
             WHERE student_id = ? AND batch_id = ?
               AND payment_status IN ('cancelled', 'failed')
             ORDER BY id DESC LIMIT 1`,
            [student_id, batch_id]
        );

        const isReEnrollment = prevRecord.length > 0;

        // For re-enrollment: start from today IST
        // For fresh enrollment: start from batch start_date (or today if batch already started)
        const batchStart    = new Date(toMySQLDate(start_date) + 'T00:00:00+05:30');
        const nowIST        = toISTDate(new Date());
        const effectiveStart = isReEnrollment
            ? nowIST                              // re-enrollment: only pay from today
            : (batchStart > nowIST ? batchStart : nowIST); // fresh: batch start or today

        // Remaining months from effectiveStart to batch end
        const diffMonths =
            (batchEnd.getFullYear()  - effectiveStart.getFullYear())  * 12 +
            (batchEnd.getMonth()     - effectiveStart.getMonth()) + 1;

        if (diffMonths <= 0) {
            return response(req, res, 'Create Subscription', false, 400, null,
                'Batch has already ended. Enrollment not possible.');
        }

        let interval   = 1;
        let period     = 'monthly';
        let totalCount = 1;

        if (plan_type === 'monthly') {
            interval   = 1;
            period     = 'monthly';
            totalCount = diffMonths;
        } else if (plan_type === 'quarterly') {
            interval   = 3;
            period     = 'monthly';
            totalCount = Math.ceil(diffMonths / 3);
        } else if (plan_type === 'annual') {
            interval   = 1;
            period     = 'yearly';
            const diffYears = batchEnd.getFullYear() - effectiveStart.getFullYear() + 1;
            totalCount = diffYears > 0 ? diffYears : 1;
        }

        if (!totalCount || totalCount <= 0 || isNaN(totalCount)) {
            return response(req, res, 'Create Subscription', false, 400, null,
                'Invalid subscription duration calculated');
        }

/* ── 6. FETCH / CREATE RAZORPAY CUSTOMER ─────────────── */

const [studentRows] = await db.execute(

    `SELECT student_name, email, mobile_no, razorpay_customer_id

     FROM master_students WHERE id = ?`,

    [student_id]

);
 
if (!studentRows.length) {

    return response(req, res, 'Create Subscription', false, 404, null, 'Student not found');

}
 
const { student_name, email, mobile_no, razorpay_customer_id } = studentRows[0];

let customerId = razorpay_customer_id;
 
if (!customerId) {
    try {
        const customer = await razorpay.customers.create({
            name:    student_name,
            email,
            contact: mobile_no
        });
        customerId = customer.id;
 
    } catch (err) {
        if (err?.error?.code === 'BAD_REQUEST_ERROR' &&
            err?.error?.description?.includes('Customer already exists')) {
 
            // Razorpay returns the existing customer's id in the error response itself
            const existingId = err?.error?.metadata?.customer_id 
                            || err?.metadata?.customer_id;
 
            if (existingId) {
                customerId = existingId;
            } else {
                // Fallback: search your own DB for any student with this email
                // who already has a razorpay_customer_id
                const [sameEmail] = await db.execute(
                    `SELECT razorpay_customer_id 
                     FROM master_students 
                     WHERE email = ? AND razorpay_customer_id IS NOT NULL 
                     LIMIT 1`,
                    [email]
                );
 
                if (sameEmail.length) {
                    customerId = sameEmail[0].razorpay_customer_id;
                } else {
                    // Last resort: fetch all and filter by email client-side
                    const allCustomers = await razorpay.customers.all({ count: 100 });
                    const match = allCustomers?.items?.find(c => c.email === email);
                    if (!match) {
                        throw new Error(`Could not resolve Razorpay customer for email: ${email}`);
                    }
                    customerId = match.id;
                }
            }
        } else {
            throw err;
        }
    }
 
    await db.execute(
        `UPDATE master_students SET razorpay_customer_id = ? WHERE id = ?`,
        [customerId, student_id]
    );
}
 

        /* ── 7. CREATE RAZORPAY PLAN + SUBSCRIPTION ───────────── */
        const plan = await razorpay.plans.create({
            period,
            interval,
            item: {
                name:     `${batch_name}-${plan_type}`,
                amount:   Number(fees) * 100,
                currency: 'INR'
            }
        });

        // Start 5 min from now (Razorpay requires future timestamp)
        const startAtTimestamp = Math.floor(
            (effectiveStart.getTime() + 5 * 60 * 1000) / 1000
        );

        const subscription = await razorpay.subscriptions.create({
            plan_id:         plan.id,
            customer_id:     customerId,
            total_count:     totalCount,
            customer_notify: 1,
            start_at:        startAtTimestamp
        });

        /* ── 8. LOG TO DB ─────────────────────────────────────── */
        await db.execute(
            `INSERT INTO payment_logs
             (student_id, batch_id, branch_id, price, subscription_plan,
              razorpay_subscription_id, razorpay_payload,
              razorpay_response, payment_status, is_active, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                student_id, batch_id, branch_id, fees, plan_type,
                subscription.id,
                JSON.stringify(subscription),
                JSON.stringify(plan),
                'pending', 1, student_id
            ]
        );

        return response(req, res, 'Create Subscription', true, 200, {
            subscription_id:   subscription.id,
            razorpay_key:      process.env.RAZORPAY_TESTKEY_ID,
            total_cycles:      totalCount,
            is_re_enrollment:  isReEnrollment,
            effective_start:   toMySQLDate(effectiveStart),
            batch_end:         toMySQLDate(batchEnd),
            customer_name:     student_name,
            customer_email:    email,
            customer_contact:  mobile_no
        }, null);

    } catch (err) {
        console.log(err);
        logger.error(`createSubscription error: ${err.message}`);
        return response(req, res, 'Create Subscription', false, 500, null, 'Something went wrong');
    }
};

/* ══════════════════════════════════════════════════════════
   VERIFY SUBSCRIPTION
   ══════════════════════════════════════════════════════════ */
export const verifySubscriptionPayment = async (req, res) => {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const {
            razorpay_payment_id,
            razorpay_subscription_id,
            razorpay_signature
        } = req.body;

        const expected = crypto
            .createHmac('sha256', process.env.RAZORPAY_TESTKEY_SECRET)
            .update(`${razorpay_payment_id}|${razorpay_subscription_id}`)
            .digest('hex');

        if (expected !== razorpay_signature) {
            await connection.rollback();
            return response(req, res, 'Verify Subscription', false, 400, null, 'Invalid signature');
        }

        const [[existingLog]] = await connection.execute(
            `SELECT id, payment_status, student_id
             FROM payment_logs
             WHERE razorpay_subscription_id = ?`,
            [razorpay_subscription_id]
        );

        if (!existingLog) {
            await connection.rollback();
            return response(req, res, 'Verify Subscription', false, 404, null, 'Payment log not found');
        }

        if (existingLog.payment_status === 'paid') {
            await connection.commit();
            return response(req, res, 'Verify Subscription', true, 200, null, 'Already verified');
        }

        const studentId = existingLog.student_id;

        const paymentDetails      = await razorpay.payments.fetch(razorpay_payment_id);
        const subscriptionDetails = await razorpay.subscriptions.fetch(razorpay_subscription_id);

        const paymentMode = paymentDetails.method;
        const nextBilling = subscriptionDetails.current_end
            ? new Date(subscriptionDetails.current_end * 1000)
            : null;

        await connection.execute(
            `UPDATE payment_logs
             SET payment_status       = 'paid',
                 razorpay_payment_id  = ?,
                 razorpay_signature   = ?,
                 razorpay_response    = ?,
                 payment_mode         = ?,
                 next_billing_at      = ?,
                 updated_at           = NOW()
             WHERE razorpay_subscription_id = ?`,
            [
                razorpay_payment_id, razorpay_signature,
                JSON.stringify(paymentDetails),
                paymentMode, nextBilling, razorpay_subscription_id
            ]
        );

        await connection.execute(
            `UPDATE master_students SET payment_status = 'Paid' WHERE id = ?`,
            [studentId]
        );

        await connection.commit();

        const [[student]] = await db.execute(
            `SELECT id, email, student_name, original_password FROM master_students WHERE id = ?`,
            [studentId]
        );

        if (student?.original_password) {
            try {
                await sendStudentWelcomeEmail({
                    email:    student.email,
                    name:     student.student_name,
                    password: student.original_password
                });

                await db.execute(
                    `UPDATE master_students SET original_password = NULL WHERE id = ?`,
                    [student.id]
                );
            } catch (mailErr) {
                logger.warn(`Welcome email failed: ${mailErr.message}`);
            }
        }

        return response(req, res, 'Verify Subscription', true, 200, null, null);

    } catch (error) {
        await connection.rollback();
        logger.error(`verifySubscriptionPayment error: ${error.message}`);
        return response(req, res, 'Verify Subscription', false, 500, null, 'Payment verification failed');
    } finally {
        connection.release();
    }
};

/* ══════════════════════════════════════════════════════════
   RAZORPAY WEBHOOK
   ══════════════════════════════════════════════════════════ */
export const razorpayWebhook = async (req, res) => {
    const connection = await db.getConnection();
    const ipAddress  = req.headers['x-forwarded-for'] || req.socket?.remoteAddress;

    let event;
    try {
        const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

        const generatedSignature = crypto
            .createHmac('sha256', secret)
            .update(req.body)
            .digest('hex');

        const receivedSignature = req.headers['x-razorpay-signature'];

        if (generatedSignature !== receivedSignature) {
            await logWebhook({
                source:       'razorpay',
                eventType:    'unknown',
                payload:      {},
                status:       'failed',
                errorMessage: 'Invalid signature',
                ipAddress
            });
            return res.status(400).send('Invalid signature');
        }

        event = JSON.parse(req.body.toString());

        const sub = event?.payload?.subscription?.entity;
        await logWebhook({
            source:      'razorpay',
            eventType:   event.event,
            referenceId: sub?.id ?? null,
            payload:     event,
            status:      'received',
            ipAddress
        });

        await connection.beginTransaction();

        if (event.event === 'subscription.charged') {
            const payment = event.payload.payment.entity;

            const [[exists]] = await connection.execute(
                `SELECT id FROM subscription_history WHERE razorpay_payment_id = ?`,
                [payment.id]
            );

            if (!exists) {
                await connection.execute(
                    `INSERT INTO subscription_history
                     (student_id, batch_id, branch_id,
                      razorpay_subscription_id, razorpay_payment_id,
                      amount, status, billing_date)
                     SELECT student_id, batch_id, branch_id,
                            ?, ?, ?, 'charged', NOW()
                     FROM payment_logs WHERE razorpay_subscription_id = ?`,
                    [sub.id, payment.id, payment.amount / 100, sub.id]
                );
            }
        }

        if (event.event === 'subscription.payment_failed') {
            const payment   = event.payload.payment?.entity;
            const paymentId = payment?.id || null;
            const amount    = payment?.amount ? payment.amount / 100 : 0;

            const [[exists]] = await connection.execute(
                `SELECT id FROM subscription_history WHERE razorpay_payment_id = ?`,
                [paymentId]
            );

            if (!exists) {
                await connection.execute(
                    `INSERT INTO subscription_history
                     (student_id, batch_id, branch_id,
                      razorpay_subscription_id, razorpay_payment_id,
                      amount, status, billing_date)
                     SELECT student_id, batch_id, branch_id,
                            ?, ?, ?, 'failed', NOW()
                     FROM payment_logs WHERE razorpay_subscription_id = ?`,
                    [sub.id, paymentId, amount, sub.id]
                );
            }
        }

        if (event.event === 'subscription.cancelled') {
            await connection.execute(
                `UPDATE payment_logs
                 SET payment_status = 'cancelled', is_active = 0
                 WHERE razorpay_subscription_id = ?`,
                [sub.id]
            );
        }

        await connection.commit();

        await logWebhook({
            source:      'razorpay',
            eventType:   event.event,
            referenceId: sub?.id ?? null,
            payload:     event,
            status:      'processed',
            ipAddress
        });

        return res.status(200).json({ status: 'ok' });

    } catch (error) {
        await connection.rollback();
        logger.error(`razorpayWebhook error: ${error.message}`);

        await logWebhook({
            source:       'razorpay',
            eventType:    event?.event ?? 'unknown',
            payload:      event ?? {},
            status:       'failed',
            errorMessage: error.message,
            ipAddress
        });

        return res.status(200).json({ status: 'received_with_error' });
    } finally {
        connection.release();
    }
};

/* ══════════════════════════════════════════════════════════
   CANCEL SUBSCRIPTION
   ══════════════════════════════════════════════════════════ */
export const cancelSubscription = async (req, res) => {
    try {
        const { subscription_id } = req.body;

        await razorpay.subscriptions.cancel(subscription_id);

        await db.execute(
            `UPDATE payment_logs
             SET payment_status = 'cancelled', is_active = 0
             WHERE razorpay_subscription_id = ?`,
            [subscription_id]
        );

        return response(req, res, 'Cancel Subscription', true, 200,
            { success: true }, 'Canceled successfully');

    } catch (error) {
        logger.error(`cancelSubscription error: ${error.message}`);
        return response(req, res, 'Cancel Subscription', false, 500, null,
            'Failed to cancel subscription');
    }
};

/* ══════════════════════════════════════════════════════════
   GET SUBSCRIPTION HISTORY
   ══════════════════════════════════════════════════════════ */
export const getSubscriptionHistory = async (req, res) => {
    try {
        const { student_id } = req.params;

        const [rows] = await db.execute(
            `SELECT
                sh.razorpay_subscription_id,
                sh.razorpay_payment_id,
                sh.amount,
                sh.status,
                sh.billing_date,
                mb.batch_name,
                mb.level
             FROM subscription_history sh
             INNER JOIN master_batches mb ON sh.batch_id = mb.id
             WHERE sh.student_id = ?
             ORDER BY sh.billing_date DESC`,
            [student_id]
        );

        return response(req, res, 'Subscription History', true, 200, rows,
            'History fetched successfully');

    } catch (error) {
        logger.error(`getSubscriptionHistory error: ${error.message}`);
        return response(req, res, 'Subscription History', false, 500, null,
            'Failed to fetch history');
    }
};