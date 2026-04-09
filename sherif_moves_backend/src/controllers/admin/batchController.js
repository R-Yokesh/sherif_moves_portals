import moment from "moment";
import * as BatchModel from "../../models/AdminModels/batchModel.js";
import response from "../../helper/Response.js";
import { checkTutorAvailability, generateSessionsForBatch } from "../../services/sessionGenerator.js";
import db from "../../config/db.js";

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

const isPreRecord = (mode) => mode === "pre_record";

/**
 * Parse selected_days from either an array or comma-separated string.
 */
const parseSelectedDays = (raw) => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    return raw.split(",").map((d) => d.trim()).filter(Boolean);
};

// ─────────────────────────────────────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────────────────────────────────────

export const createBatch = async (req, res, next) => {
    try {
        const data = req.body;

        if (!data.total_sessions || data.total_sessions <= 0) {
            return response(req, res, "Create", false, 400, null, "Monthly session limit required");
        }

        // ── Duplicate batch name check ───────────────────────────────────────────
        const [existing] = await db.execute(
            `SELECT id FROM master_batches WHERE branch_id = ? AND batch_name = ? AND is_active = 1`,
            [data.branch_id, data.batch_name]
        );

        if (existing.length > 0) {
            return response(req, res, "Create Batch", false, 400, null,
                "Batch name already exists in this branch");
        }

        if (moment(data.end_date).isBefore(data.start_date)) {
            return response(req, res, "Create", false, 400, null, "Invalid date range");
        }

        let selectedDays = parseSelectedDays(data.selected_days);

        if (data.frequency !== "Daily" && data.frequency !== "Weekends" && selectedDays.length === 0) {
            return response(req, res, "Create", false, 400, null, "Please select at least one day");
        }

        // ── Tutor availability check ─────────────────────────────────────────────
        // pre_record: tutor is OPTIONAL.
        //   - If tutor_id is provided → check availability (tutor is pre-assigned).
        //   - If tutor_id is absent   → skip check (sessions will have no tutor).
        // non-pre_record: tutor_id is REQUIRED and availability is always checked.
        if (isPreRecord(data.mode)) {
            if (data.tutor_id) {
                const availability = await checkTutorAvailability(
                    data.tutor_id,
                    data.start_date,
                    data.end_date,
                    data.start_time,
                    data.end_time,
                    selectedDays,
                    data.mode
                );

                if (!availability.available) {
                    return response(req, res, "Create", false, 400, null,
                        `${availability.reason || "Tutor not available"} on ${availability.date}`);
                }
            }
            // else: no tutor_id → skip availability check entirely
        } else {
            // non-pre_record — tutor_id is mandatory
            if (!data.tutor_id) {
                return response(req, res, "Create", false, 400, null,
                    "tutor_id is required for non-pre_record batches");
            }

            const availability = await checkTutorAvailability(
                data.tutor_id,
                data.start_date,
                data.end_date,
                data.start_time,
                data.end_time,
                selectedDays,
                data.mode
            );

            if (!availability.available) {
                return response(req, res, "Create", false, 400, null,
                    `${availability.reason || "Tutor not available"} on ${availability.date}`);
            }
        }

        const batchId = await BatchModel.createBatch({
            ...data,
            tutor_id: data.tutor_id ?? null,
            selected_days: JSON.stringify(selectedDays),
            created_by: req.user?.id,
        });

        await generateSessionsForBatch(batchId, "INITIAL");

        return response(req, res, "Create", true, 200, { id: batchId }, "Batch created");
    } catch (err) {
        next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET ALL
// ─────────────────────────────────────────────────────────────────────────────

export const getBatches = async (req, res, next) => {
    try {
        const data = await BatchModel.getAllBatches(req.branch_id);
        return response(req, res, "Fetch All Batches", true, 200, data, "Success");
    } catch (err) {
        next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET BY ID
// ─────────────────────────────────────────────────────────────────────────────

export const getBatchById = async (req, res, next) => {
    try {
        const data = await BatchModel.getBatchById(req.params.id, req.branch_id);
        if (!data) {
            return response(req, res, "Fetch Batch", false, 404, null, "Batch not found or unauthorized");
        }
        return response(req, res, "Fetch Batch", true, 200, data, "Success");
    } catch (err) {
        next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────────────────────────────────────

export const updateBatch = async (req, res, next) => {
    try {
        const batchId = req.params.id;
        const existingData = await BatchModel.getBatchById(batchId);

        if (!existingData) {
            return response(req, res, "Update", false, 404, null, "Batch not found");
        }

        const existing = existingData.batch || existingData;

        // ── Batch name duplicate check ───────────────────────────────────────────
        const duplicate = await BatchModel.findByName(
            req.body.batch_name || existing.batch_name,
            req.body.branch_id || existing.branch_id,
            batchId
        );

        if (duplicate) {
            return response(req, res, "Update", false, 400, null,
                "Batch name already exists in this branch");
        }

        // ── Resolve selected days ────────────────────────────────────────────────
        let selectedDays = [];

        if (req.body.selected_days) {
            selectedDays = parseSelectedDays(req.body.selected_days);
        } else {
            try {
                selectedDays = JSON.parse(existing.selected_days || "[]");
            } catch {
                selectedDays = parseSelectedDays(existing.selected_days);
            }
        }

        const resolvedFrequency = req.body.frequency || existing.frequency;
        const resolvedMode = req.body.mode || existing.mode;

        if (resolvedFrequency !== "Daily" && resolvedFrequency !== "Weekends" && selectedDays.length === 0) {
            return response(req, res, "Update", false, 400, null, "Please select valid days");
        }

        // ── Determine whether schedule-relevant fields changed ───────────────────
        // FIX: use `!== undefined` instead of truthy check to correctly detect
        const tutorIdChanged = req.body.tutor_id !== undefined && req.body.tutor_id !== existing.tutor_id;
        const startDateChanged = req.body.start_date !== undefined && req.body.start_date !== existing.start_date;
        const endDateChanged = req.body.end_date !== undefined && req.body.end_date !== existing.end_date;
        const startTimeChanged = req.body.start_time !== undefined && req.body.start_time !== existing.start_time;
        const daysChanged = req.body.selected_days !== undefined;
        const modeChanged = req.body.mode !== undefined && req.body.mode !== existing.mode;
        const totalSessionsChanged = req.body.total_sessions !== undefined && req.body.total_sessions !== existing.total_sessions;
        const frequencyChanged = req.body.frequency !== undefined && req.body.frequency !== existing.frequency;

        const scheduleRelevantChange =
            tutorIdChanged || startDateChanged || endDateChanged ||
            startTimeChanged || daysChanged || modeChanged ||
            totalSessionsChanged || frequencyChanged;

        // ── Tutor availability check on schedule-relevant change ─────────────────
        if (scheduleRelevantChange) {
            const newTutorId = req.body.tutor_id !== undefined ? req.body.tutor_id : existing.tutor_id;

            if (isPreRecord(resolvedMode)) {
                if (newTutorId) {
                    const availability = await checkTutorAvailability(
                        newTutorId,
                        req.body.start_date || existing.start_date,
                        req.body.end_date || existing.end_date,
                        req.body.start_time || existing.start_time,
                        req.body.end_time || existing.end_time,
                        selectedDays,
                        resolvedMode,
                        batchId
                    );

                    if (!availability.available) {
                        return response(req, res, "Update", false, 400, null,
                            `${availability.reason || "Tutor not available"} on ${availability.date}`);
                    }
                }
                // No tutor_id for pre_record → skip check
            } else {
                // non-pre_record — tutor required
                if (!newTutorId) {
                    return response(req, res, "Update", false, 400, null,
                        "tutor_id is required for non-pre_record batches");
                }

                const availability = await checkTutorAvailability(
                    newTutorId,
                    req.body.start_date || existing.start_date,
                    req.body.end_date || existing.end_date,
                    req.body.start_time || existing.start_time,
                    req.body.end_time || existing.end_time,
                    selectedDays,
                    resolvedMode,
                    batchId
                );

                if (!availability.available) {
                    return response(req, res, "Update", false, 400, null,
                        `${availability.reason || "Tutor not available"} on ${availability.date}`);
                }
            }
        }

        // ── Build update payload ─────────────────────────────────────────────────
        const updateData = {
            ...existing,
            ...req.body,
            tutor_id: isPreRecord(resolvedMode)
                ? (req.body.tutor_id !== undefined ? req.body.tutor_id : existing.tutor_id) ?? null
                : (req.body.tutor_id ?? existing.tutor_id),
            selected_days: JSON.stringify(selectedDays),
            updated_by: req.user?.id,
        };

        await BatchModel.updateBatch(batchId, updateData);

        // ── Delete + regenerate sessions if any schedule field changed ────────────
        if (scheduleRelevantChange) {
            await db.execute(`DELETE FROM master_sessions WHERE batch_id = ?`, [batchId]);
            await db.execute(`UPDATE master_batches SET generated_until = NULL WHERE id = ?`, [batchId]);
            await generateSessionsForBatch(batchId, "INITIAL");
        }

        return response(req, res, "Update", true, 200, null, "Batch updated & sessions regenerated");
    } catch (err) {
        next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PAUSE
// ─────────────────────────────────────────────────────────────────────────────

export const pauseBatchSchedule = async (req, res, next) => {
    try {
        const batchId = req.params.id;

        await db.execute(
            `UPDATE master_batches SET is_schedule_active = 0, schedule_stopped_at = ? WHERE id = ?`,
            [moment().format("YYYY-MM-DD"), batchId]
        );

        return response(req, res, "Pause", true, 200, null, "Schedule paused");
    } catch (err) {
        next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// RESUME
// ─────────────────────────────────────────────────────────────────────────────

export const resumeBatchSchedule = async (req, res, next) => {
    try {
        const batchId = req.params.id;

        await db.execute(
            `UPDATE master_batches SET is_schedule_active = 1, schedule_stopped_at = NULL WHERE id = ?`,
            [batchId]
        );

        await generateSessionsForBatch(batchId, "RESUME");

        return response(req, res, "Resume", true, 200, null, "Schedule resumed");
    } catch (err) {
        next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// MANUAL CRON
// ─────────────────────────────────────────────────────────────────────────────

export const manualCronHit = async (req, res, next) => {
    try {
        const [batches] = await db.execute(
            `SELECT id FROM master_batches WHERE is_schedule_active = 1 AND is_active = 1`
        );

        for (const batch of batches) {
            await generateSessionsForBatch(batch.id, "CRON");
        }

        return response(req, res, "Manual Cron", true, 200, null, "Cron executed");
    } catch (err) {
        next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE
// ─────────────────────────────────────────────────────────────────────────────

export const deleteBatch = async (req, res, next) => {
    try {
        const batchId = req.params.id;

        const existing = await BatchModel.getBatchById(batchId, req.user.branch_id);
        if (!existing) {
            return response(req, res, "Delete Batch", false, 404, null, "Unauthorized access");
        }

        // Block delete if completed sessions exist
        const [completedSessions] = await db.execute(
            `SELECT id FROM master_sessions
       WHERE batch_id = ? AND status = 'completed' AND is_active = 1`,
            [batchId]
        );

        if (completedSessions.length > 0) {
            return response(req, res, "Delete Batch", false, 400, null,
                "Cannot delete batch. Completed sessions exist.");
        }

        // Soft delete all sessions
        await db.execute(
            `UPDATE master_sessions SET is_active = 0 WHERE batch_id = ?`,
            [batchId]
        );

        // Soft delete batch
        await BatchModel.deleteBatch(batchId, req.user?.id);

        return response(req, res, "Delete Batch", true, 200, null,
            "Batch and related sessions deleted successfully");
    } catch (err) {
        next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// DROPDOWN LIST
// ─────────────────────────────────────────────────────────────────────────────

export const getBatchDropdownList = async (req, res, next) => {
    try {
        const batches = await BatchModel.getBatchDropdownList(req.branch_id);
        return response(req, res, "Batch List", true, 200, batches,
            "Active batches fetched successfully");
    } catch (err) {
        next(err);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// FREQUENCIES
// ─────────────────────────────────────────────────────────────────────────────

export const getFrequencies = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT id, name FROM master_frequency ORDER BY id"
        );
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error("Error fetching frequencies:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// LEVELS
// ─────────────────────────────────────────────────────────────────────────────

export const getLevels = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT id, name FROM master_level ORDER BY id"
        );
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        console.error("Error fetching levels:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET AVAILABLE TUTORS FOR BATCH CREATION / EDITING
// ─────────────────────────────────────────────────────────────────────────────

export const getAvailableTutors = async (req, res, next) => {
    try {
        const {
            batch_id,
            start_date,
            end_date,
            start_time,
            end_time,
            frequency,
            selected_days,
            mode,
        } = req.body;

        // pre_record batches don't require tutors
        if (isPreRecord(mode)) {
            return response(req, res, "Tutor List", true, 200, [],
                "pre_record mode does not require a tutor");
        }

        // Default: return all active tutors if no schedule given
        if (!start_date || !end_date || !start_time || !frequency) {
            const [tutors] = await db.execute(
                `SELECT id, tutor_name FROM master_tutors WHERE is_active = 1`
            );
            return response(req, res, "Tutor List", true, 200, tutors, "All active tutors");
        }

        // Resolve selected days by frequency
        let selectedDays = [];

        if (frequency === "Daily") {
            selectedDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        } else if (frequency === "Weekends") {
            selectedDays = ["Saturday", "Sunday"];
        } else {
            selectedDays = parseSelectedDays(selected_days);
        }

        const [tutors] = await db.execute(
            `SELECT id, tutor_name FROM master_tutors WHERE is_active = 1`
        );

        const availableTutors = [];

        for (const tutor of tutors) {
            const availability = await checkTutorAvailability(
                tutor.id,
                start_date,
                end_date,
                start_time,
                end_time,
                selectedDays,
                mode,
                batch_id
            );

            if (availability.available) {
                availableTutors.push(tutor);
            }
        }

        return response(req, res, "Available Tutors", true, 200, availableTutors, "Filtered tutors");
    } catch (err) {
        next(err);
    }
};