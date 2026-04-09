import db from "../config/db.js";
import moment from "moment";

// ─────────────────────────────────────────────────────────────────────────────
// CHECK TUTOR AVAILABILITY
// ─────────────────────────────────────────────────────────────────────────────

export const checkTutorAvailability = async (
    tutor_id,
    start_date,
    end_date,
    start_time,
    end_time,          // FIX #1: added end_time parameter (was missing — needed for slot range check)
    selectedDays,
    mode,
    batchId = null
) => {

    // pre_record sessions don't need a tutor → always available
    if (mode === "pre_record") {
        return { available: true };
    }

    // Map batch mode to availability mode
    const modeMapping = {
        'online':  'Online',
        'offline': 'Offline',
    };
    const availabilityMode = modeMapping[mode] || mode;

    let currentDate = moment(start_date);
    const lastDate  = moment(end_date);

    while (currentDate.isSameOrBefore(lastDate)) {

        const dayName = currentDate.format("dddd");

        if (selectedDays.includes(dayName)) {

            // ── Check for session conflicts (exclude current batch when updating) ──
            let conflictQuery = `SELECT id FROM master_sessions
                WHERE tutor_id = ?
                AND session_date = ?
                AND is_active = 1
                AND (start_time < ? AND end_time > ?)`;
            // FIX #2: was checking exact start_time match only — now checks proper
            // overlap: any session whose window intersects [start_time, end_time).
            const conflictParams = [
                tutor_id,
                currentDate.format("YYYY-MM-DD"),
                end_time,    // existing.start_time < new end_time
                start_time   // existing.end_time   > new start_time
            ];

            if (batchId) {
                conflictQuery += ` AND batch_id != ?`;
                conflictParams.push(batchId);
            }

            const [conflict] = await db.execute(conflictQuery, conflictParams);

            if (conflict.length > 0) {
                return {
                    available: false,
                    date: currentDate.format("YYYY-MM-DD"),
                    reason: "Session conflict"
                };
            }

            // ── Check tutor availability slots ──────────────────────────────
            // FIX #3: availability slot must fully cover [start_time, end_time].
            // Original code checked end_time >= start_time which allowed a slot
            // ending at 09:30 to appear valid for a session running until 11:00.
            const [availability] = await db.execute(
                `SELECT id FROM tutor_availability
                WHERE tutor_id = ?
                AND mode = ?
                AND availability_start_date <= ?
                AND availability_end_date >= ?
                AND day_name = ?
                AND start_time <= ?
                AND end_time >= ?
                AND is_enabled = 1`,
                [
                    tutor_id,
                    availabilityMode,
                    currentDate.format("YYYY-MM-DD"),
                    currentDate.format("YYYY-MM-DD"),
                    dayName,
                    start_time,
                    end_time    // FIX #3: was start_time — slot must cover session end
                ]
            );

            if (availability.length === 0) {
                return {
                    available: false,
                    date: currentDate.format("YYYY-MM-DD"),
                    reason: "No tutor availability"
                };
            }
        }

        currentDate.add(1, "day");
    }

    return { available: true };
};

// ─────────────────────────────────────────────────────────────────────────────
// GENERATE MONTHLY SESSIONS FOR A BATCH
// trigger: "INITIAL" | "CRON" | "RESUME"
// ─────────────────────────────────────────────────────────────────────────────

export const generateSessionsForBatch = async (batchId, trigger = "CRON") => {

    const [rows] = await db.execute(
        `SELECT * FROM master_batches 
         WHERE id = ? AND is_active = 1`,
        [batchId]
    );

    if (!rows.length) return;

    const batch = rows[0];

    if (!batch.is_schedule_active) return;
    if (!batch.total_sessions || batch.total_sessions <= 0) return;

    const overallStart = moment(batch.start_date, "YYYY-MM-DD");
    const overallEnd   = moment(batch.end_date,   "YYYY-MM-DD");

    const nowIST = moment().utcOffset(330);

    let monthStart =
        trigger === "INITIAL"
            ? overallStart.clone().startOf("month")
            : nowIST.clone().startOf("month");

    // Always generate current month + next month so sessions are ready ahead
    // of time. For INITIAL we also include the following month so batches that
    // start late in a month don't run dry immediately.
    // FIX #4: INITIAL trigger now also gets a next-month pass (the original
    // code only did this for CRON/RESUME, leaving batches starting near month-
    // end with no sessions generated for the coming month).
    const monthsToGenerate = [];
    monthsToGenerate.push(monthStart.clone());

    const daysLeftInMonth = (trigger === "INITIAL" ? overallStart : nowIST)
        .clone()
        .endOf("month")
        .diff(trigger === "INITIAL" ? overallStart : nowIST, "days");

    if (daysLeftInMonth < 7) {
        monthsToGenerate.push(monthStart.clone().add(1, "month"));
    }

    for (const mStart of monthsToGenerate) {
        let mEnd = mStart.clone().endOf("month");

        // Clamp to batch overall end date
        if (mEnd.isAfter(overallEnd)) {
            mEnd = overallEnd.clone();
        }

        // Skip entirely if this month is beyond the batch end
        if (mStart.isAfter(overallEnd)) continue;

        // Count existing sessions in this month
        const [existingSessions] = await db.execute(
            `SELECT COUNT(*) as total
             FROM master_sessions
             WHERE batch_id = ?
             AND is_active = 1
             AND session_date BETWEEN ? AND ?`,
            [
                batchId,
                mStart.format("YYYY-MM-DD"),
                mEnd.format("YYYY-MM-DD")
            ]
        );

        const alreadyCreated  = existingSessions[0].total;
        const remainingLimit  = batch.total_sessions - alreadyCreated;

        if (remainingLimit <= 0) continue;

        // Resolve selected days from frequency
        let selectedDays = [];

        if (batch.frequency === "Daily") {
            selectedDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        } else if (batch.frequency === "Weekends") {
            selectedDays = ["Saturday", "Sunday"];
        } else {
            try {
                selectedDays =
                    typeof batch.selected_days === "string"
                        ? JSON.parse(batch.selected_days)
                        : batch.selected_days || [];
            } catch {
                selectedDays = [];
            }
        }

        let currentDate = mStart.clone();
        let count       = 0;

        while (currentDate.isSameOrBefore(mEnd) && count < remainingLimit) {

            // Don't create sessions before the batch's overall start date
            if (currentDate.isBefore(overallStart)) {
                currentDate.add(1, "day");
                continue;
            }

            const dayName = currentDate.format("dddd");

            if (selectedDays.includes(dayName)) {

                // Skip if a session already exists for this date in this batch
                const [exists] = await db.execute(
                    `SELECT id FROM master_sessions
                     WHERE batch_id = ?
                     AND session_date = ?
                     AND is_active = 1`,
                    [batch.id, currentDate.format("YYYY-MM-DD")]
                );

                if (!exists.length) {

                    await db.execute(`
                        INSERT INTO master_sessions
                        (batch_id, branch_id, session_date, day_of_week,
                         start_time, end_time, mode, tutor_id,
                         status, is_active, created_by)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'scheduled', 1, ?)
                    `, [
                        batch.id,
                        batch.branch_id,
                        currentDate.format("YYYY-MM-DD"),
                        dayName,
                        batch.start_time,
                        batch.end_time,
                        batch.mode,
                        // pre_record: tutor is null at batch level → sessions also get null
                        batch.mode === "pre_record" ? null : batch.tutor_id,
                        batch.created_by
                    ]);

                    count++;
                }
            }

            currentDate.add(1, "day");
        }
    }
};