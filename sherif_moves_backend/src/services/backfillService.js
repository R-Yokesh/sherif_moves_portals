import db from "../config/db.js";
import moment from "moment";

/**
 * Backfills missing sessions for all active batches.
 * Safe to call multiple times — duplicate guard prevents double inserts.
 * Returns a summary report of what was processed.
 */
export const backfillMissingSessionsService = async () => {

    const report = {
        totalBatches: 0,
        processed: [],
        skipped: [],
        failed: [],
    };

    const [batches] = await db.execute(
        `SELECT * FROM master_batches
         WHERE is_active = 1
         AND is_schedule_active = 1
         AND total_sessions > 0`
    );

    report.totalBatches = batches.length;

    for (const batch of batches) {

        try {

            // ── Validate branch_id exists ─────────────────────────────────────
            if (batch.branch_id) {
                const [branch] = await db.execute(
                    `SELECT branch_id FROM master_branches WHERE branch_id = ?`,
                    [batch.branch_id]
                );
                if (!branch.length) {
                    report.skipped.push({
                        batchId: batch.id,
                        batchName: batch.batch_name,
                        reason: `branch_id ${batch.branch_id} does not exist in master_branches`,
                    });
                    continue;
                }
            }

            // ── Validate tutor_id exists (if not pre_record) ──────────────────
            if (batch.mode !== "pre_record" && batch.tutor_id) {
                const [tutor] = await db.execute(
                    `SELECT id FROM master_tutors WHERE id = ? AND is_active = 1`,
                    [batch.tutor_id]
                );
                if (!tutor.length) {
                    report.skipped.push({
                        batchId: batch.id,
                        batchName: batch.batch_name,
                        reason: `tutor_id ${batch.tutor_id} does not exist or is inactive`,
                    });
                    continue;
                }
            }

            const overallStart = moment(batch.start_date, "YYYY-MM-DD");
            const overallEnd = moment(batch.end_date, "YYYY-MM-DD");

            // Count all sessions already created for this batch globally
            const [existing] = await db.execute(
                `SELECT COUNT(*) as total
                 FROM master_sessions
                 WHERE batch_id = ? AND is_active = 1`,
                [batch.id]
            );

            const alreadyCreated = existing[0].total;
            const remaining = batch.total_sessions - alreadyCreated;

            if (remaining <= 0) {
                report.skipped.push({
                    batchId: batch.id,
                    batchName: batch.batch_name,
                    reason: "Already fully scheduled",
                    alreadyCreated,
                    totalSessions: batch.total_sessions,
                });
                continue;
            }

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

            let currentDate = overallStart.clone();
            let count = 0;
            const createdDates = [];

            while (currentDate.isSameOrBefore(overallEnd) && count < remaining) {

                const dayName = currentDate.format("dddd");

                if (selectedDays.includes(dayName)) {

                    // Duplicate guard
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
                            batch.mode === "pre_record" ? null : batch.tutor_id,
                            batch.created_by,
                        ]);

                        createdDates.push(currentDate.format("YYYY-MM-DD"));
                        count++;
                    }
                }

                currentDate.add(1, "day");
            }

            report.processed.push({
                batchId: batch.id,
                batchName: batch.batch_name,
                alreadyCreated,
                totalSessions: batch.total_sessions,
                newSessionsCreated: count,
                createdDates,
            });

        } catch (err) {
            report.failed.push({
                batchId: batch.id,
                batchName: batch.batch_name,
                error: err.message,
            });
        }
    }

    return report;
};