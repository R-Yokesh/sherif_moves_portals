import * as BranchBatchModel from "../../models/BranchAdminModels/branchBatchModel.js";
import response from "../../helper/Response.js";
import moment from "moment";
import { checkTutorAvailability, generateSessionsForBatch } from "../../services/sessionGenerator.js";
import db from "../../config/db.js";

/**
 * CREATE BATCH - BRANCH ADMIN
 * Branch admin can only create batches within their own branch
 */
export const createBatch = async (req, res, next) => {
    try {
        const data = req.body;
        const branch_id = req.user.branch_id;

        if (!data.total_sessions || data.total_sessions <= 0)
            return response(req, res, "Create", false, 400, null, "Monthly session limit required");

        if (moment(data.end_date).isBefore(data.start_date))
            return response(req, res, "Create", false, 400, null, "Invalid date range");

        let selectedDays = [];

        if (Array.isArray(data.selected_days)) {
            selectedDays = data.selected_days;
        } else if (typeof data.selected_days === "string") {
            selectedDays = data.selected_days.split(",").map(d => d.trim()).filter(Boolean);
        }

        if (data.frequency !== "Daily" && selectedDays.length === 0)
            return response(req, res, "Create", false, 400, null, "Please select valid days");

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
            const reason = availability.reason || 'Tutor not available';
            return response(req, res, "Create", false, 400, null, `${reason} on ${availability.date}`);
        }

        const batchId = await BranchBatchModel.createBatch({
            ...data,
            branch_id,
            selected_days: JSON.stringify(selectedDays),
            created_by: req.user?.id
        });

        await generateSessionsForBatch(batchId, "INITIAL");

        return response(req, res, "Create Batch", true, 201, { id: batchId }, "Batch created successfully");

    } catch (err) { next(err); }
};

/**
 * GET ALL BATCHES - BRANCH ADMIN
 * Shows only batches belonging to their branch
 */
export const getBatches = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const data = await BranchBatchModel.getAllBatchesByBranch(branch_id);
        return response(req, res, "Fetch All Batches", true, 200, data, "Success");
    } catch (err) { next(err); }
};

/**
 * GET BATCH BY ID - BRANCH ADMIN
 * Verifies batch belongs to their branch
 */
export const getBatchById = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const data = await BranchBatchModel.getBatchById(req.params.id, branch_id);
        if (!data) return response(req, res, "Fetch Batch", false, 404, null, "Batch not found or unauthorized");
        return response(req, res, "Fetch Batch", true, 200, data, "Success");
    } catch (err) { next(err); }
};

/**
 * UPDATE BATCH - BRANCH ADMIN
 * Can only update batches in their branch
 */
export const updateBatch = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const batchId = req.params.id;

        const existing = await BranchBatchModel.getBatchById(batchId, branch_id);
        if (!existing)
            return response(req, res, "Update", false, 404, null, "Unauthorized access");

        let selectedDays = [];

        if (req.body.selected_days) {
            selectedDays = Array.isArray(req.body.selected_days)
                ? req.body.selected_days
                : req.body.selected_days.split(",").map(d => d.trim()).filter(Boolean);
        } else {
            selectedDays = JSON.parse(existing.selected_days || "[]");
        }

        /* ========= TUTOR AVAILABILITY CHECK FOR CHANGES ========= */

        const tutorIdChanged = req.body.tutor_id && req.body.tutor_id !== existing.tutor_id;
        const startDateChanged = req.body.start_date && req.body.start_date !== existing.start_date;
        const endDateChanged = req.body.end_date && req.body.end_date !== existing.end_date;
        const startTimeChanged = req.body.start_time && req.body.start_time !== existing.start_time;
        const daysChanged = req.body.selected_days !== undefined;

        if (tutorIdChanged || startDateChanged || endDateChanged || startTimeChanged || daysChanged) {
            const newTutorId = req.body.tutor_id || existing.tutor_id;
            const newStartDate = req.body.start_date || existing.start_date;
            const newEndDate = req.body.end_date || existing.end_date;
            const newStartTime = req.body.start_time || existing.start_time;
            const newEndTime = req.body.end_time || existing.end_time;
            const newMode = req.body.mode || existing.mode;

            const availability = await checkTutorAvailability(
                newTutorId,
                newStartDate,
                newEndDate,
                newStartTime,
                newEndTime,
                selectedDays,
                newMode,
                batchId
            );

            if (!availability.available) {
                const reason = availability.reason || 'Tutor not available';
                return response(req, res, "Update", false, 400, null, `${reason} on ${availability.date}`);
            }
        }

        const scheduleChanged =
            req.body.start_date ||
            req.body.end_date ||
            req.body.frequency ||
            req.body.selected_days ||
            req.body.start_time ||
            req.body.tutor_id ||
            req.body.total_sessions;

        const updateData = {
            ...existing,
            ...req.body,
            selected_days: JSON.stringify(selectedDays),
            updated_by: req.user?.id
        };

        await BranchBatchModel.updateBatch(batchId, updateData, branch_id);

        if (scheduleChanged) {

            await db.execute(
                `DELETE FROM master_sessions WHERE batch_id = ?`,
                [batchId]
            );

            await db.execute(
                `UPDATE master_batches SET generated_until = NULL WHERE id = ?`,
                [batchId]
            );

            await generateSessionsForBatch(batchId, "INITIAL");
        }

        return response(req, res, "Update Batch", true, 200, null, "Batch updated successfully");

    } catch (err) { next(err); }
};

/**
 * DELETE BATCH - BRANCH ADMIN
 * Can only delete batches in their branch
 */
export const deleteBatch = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const batchId = req.params.id;

        // Check batch belongs to branch
        const existing = await BranchBatchModel.getBatchById(batchId, branch_id);
        if (!existing) {
            return response(req, res, "Delete Batch", false, 404, null, "Unauthorized access");
        }

        // Check if any completed sessions exist
        const [completedSessions] = await db.execute(
            `SELECT id FROM master_sessions
             WHERE batch_id = ?
             AND branch_id = ?
             AND status = 'completed'
             AND is_active = 1`,
            [batchId, branch_id]
        );

        if (completedSessions.length > 0) {
            return response(req, res, "Delete Batch", false, 400, null, "Cannot delete batch. Completed sessions exist.");
        }

        // Soft delete all sessions of this batch (branch safe)
        await db.execute(
            `UPDATE master_sessions
             SET is_active = 0
             WHERE batch_id = ?
             AND branch_id = ?`,
            [batchId, branch_id]
        );

        // Soft delete batch
        await BranchBatchModel.deleteBatch(batchId, branch_id, req.user?.id);

        return response(req, res, "Delete Batch", true, 200, null, "Batch and related sessions deleted successfully");

    } catch (err) {
        next(err);
    }
};

/**
 * GET BATCH DROPDOWN LIST - BRANCH ADMIN
 * Returns list of active batches for dropdown/select
 */
export const getBatchDropdownList = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const batches = await BranchBatchModel.getBatchDropdownList(branch_id);
        return response(req, res, "Batch List", true, 200, batches, "Active batches fetched successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * GET STUDENTS IN BATCH - BRANCH ADMIN
 * Shows all students enrolled in a specific batch
 */
export const getStudentsInBatch = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const batch_id = req.params.id;

        // Verify batch belongs to their branch
        const batch = await BranchBatchModel.getBatchById(batch_id, branch_id);
        if (!batch) return response(req, res, "Fetch Students", false, 404, null, "Batch not found or unauthorized");

        const students = await BranchBatchModel.getStudentsInBatch(batch_id, branch_id);
        return response(req, res, "Fetch Batch Students", true, 200, students, "Students fetched successfully");
    } catch (err) {
        next(err);
    }
};

/**
 * GET AVAILABLE STUDENTS FOR BATCH - BRANCH ADMIN
 * Shows students from their branch that can be enrolled (not already in batch)
 */
export const getAvailableStudents = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const excludeBatchId = req.query.excludeBatchId || null;

        const students = await BranchBatchModel.getAvailableStudentsForBatch(branch_id, excludeBatchId);
        return response(req, res, "Available Students", true, 200, students, "Available students fetched successfully");
    } catch (err) {
        next(err);
    }
};

export const pauseBatchSchedule = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const batchId = req.params.id;

        const existing = await BranchBatchModel.getBatchById(batchId, branch_id);
        if (!existing)
            return response(req, res, "Pause", false, 404, null, "Unauthorized access");

        await db.execute(
            `UPDATE master_batches SET is_schedule_active=0, schedule_stopped_at=? WHERE id=?`,
            [moment().format("YYYY-MM-DD"), batchId]
        );

        return response(req, res, "Pause", true, 200, null, "Schedule paused");

    } catch (err) { next(err); }
};

export const resumeBatchSchedule = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const batchId = req.params.id;

        const existing = await BranchBatchModel.getBatchById(batchId, branch_id);
        if (!existing)
            return response(req, res, "Resume", false, 404, null, "Unauthorized access");

        await db.execute(
            `UPDATE master_batches SET is_schedule_active=1, schedule_stopped_at=NULL WHERE id=?`,
            [batchId]
        );

        await generateSessionsForBatch(batchId, "RESUME");

        return response(req, res, "Resume", true, 200, null, "Schedule resumed");

    } catch (err) { next(err); }
};

export const manualCronHit = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;

        const [batches] = await db.execute(
            `SELECT id FROM master_batches 
             WHERE branch_id=? AND is_schedule_active=1 AND is_active=1`,
            [branch_id]
        );

        for (const batch of batches) {
            await generateSessionsForBatch(batch.id, "CRON");
        }

        return response(req, res, "Manual Cron", true, 200, null, "Cron executed");

    } catch (err) { next(err); }
};