import * as SessionModel from "../../models/BranchAdminModels/branchSessionModel.js";

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/** Convert "HH:MM" or "HH:MM:SS" to minutes since midnight. */
const timeToMinutes = (time) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
};

const classifyError = (message) => {
    if (message.includes("Conflict") || message.includes("Duplicate"))
        return "SCHEDULING_CONFLICT";
    if (
        message.includes("not found") ||
        message.includes("cannot be") ||
        message.includes("required") ||
        message.includes("mandatory") ||
        message.includes("Missing") ||
        message.includes("past") ||
        message.includes("completed") ||
        message.includes("Access denied") ||
        message.includes("does not belong") ||
        message.includes("access denied") ||
        message.includes("maximum")
    ) return "VALIDATION_ERROR";
    return "SERVER_ERROR";
};

const errorResponse = (res, error) => {
    const type = classifyError(error.message);
    const status = type === "SERVER_ERROR" ? 500 : 400;
    return res.status(status).json({ success: false, message: error.message, errorType: type });
};

// ─────────────────────────────────────────────────────────────────────────────
// BULK CREATE SESSIONS
// ─────────────────────────────────────────────────────────────────────────────

export const branchSaveBatchSessions = async (req, res) => {
    try {
        const { batch_id, sessions } = req.body;
        const user_id = req.user?.id || null;
        const branch_id = req.branch_id;

        if (!batch_id)
            return res.status(400).json({ success: false, message: "Batch ID is mandatory." });
        if (!user_id)
            return res.status(400).json({ success: false, message: "Unable to create sessions." });
        if (!sessions || sessions.length === 0)
            return res.status(400).json({ success: false, message: "Session data is required." });

        // ── Per-session validation ────────────────────────────────────────────
        for (let i = 0; i < sessions.length; i++) {
            const s = sessions[i];

            if (!s.session_date || !s.start_time || !s.end_time)
                return res.status(400).json({
                    success: false,
                    message: `Session ${i + 1}: session_date, start_time and end_time are required.`,
                });

            if (timeToMinutes(s.start_time) >= timeToMinutes(s.end_time))
                return res.status(400).json({
                    success: false,
                    message: `Session ${i + 1}: Start time must be before end time.`,
                });

            if (s.mode !== "pre_record" && !s.tutor_id)
                return res.status(400).json({
                    success: false,
                    message: `Session ${i + 1}: tutor_id is required for non-pre_record sessions.`,
                });
        }

        const result = await SessionModel.branchBulkCreateSessions(
            batch_id, sessions, user_id, branch_id
        );

        return res.status(201).json({
            success: true,
            message: "Sessions stored successfully",
            insertedRows: result.affectedRows,
        });
    } catch (error) {
        return errorResponse(res, error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// BULK UPDATE SESSIONS  (mixed — existing ids updated, no-id entries inserted)
// ─────────────────────────────────────────────────────────────────────────────

export const branchBulkUpdateSessions = async (req, res) => {
    try {
        const { sessions } = req.body;
        const updated_by = req.user?.id || null;
        const branch_id = req.branch_id;

        if (!updated_by)
            return res.status(400).json({ success: false, message: "updated_by is mandatory." });
        if (!sessions || !Array.isArray(sessions) || sessions.length === 0)
            return res.status(400).json({ success: false, message: "sessions array is required." });

        const toUpdate = [];
        const toCreate = [];

        for (let i = 0; i < sessions.length; i++) {
            const s = sessions[i];

            if (s.start_time && s.end_time) {
                if (timeToMinutes(s.start_time) >= timeToMinutes(s.end_time))
                    return res.status(400).json({
                        success: false,
                        message: `Session at index ${i}: Start time must be before end time.`,
                    });
            }

            if (s.id) {
                toUpdate.push(s);
            } else {
                if (!s.session_date || !s.start_time || !s.end_time)
                    return res.status(400).json({
                        success: false,
                        message: `New session at index ${i}: session_date, start_time and end_time are required.`,
                    });

                if (s.mode !== "pre_record" && !s.tutor_id)
                    return res.status(400).json({
                        success: false,
                        message: `New session at index ${i}: tutor_id is required for non-pre_record sessions.`,
                    });

                toCreate.push(s);
            }
        }

        // batch_id required when inserting new sessions
        // branch_id always comes from token — no need to accept from body
        if (toCreate.length > 0 && !req.body.batch_id)
            return res.status(400).json({
                success: false,
                message: "batch_id is required in the request body when adding new sessions.",
            });

        // Session limit check for new sessions
        if (toCreate.length > 0) {
            const limit = await SessionModel.branchGetBatchSessionLimit(req.body.batch_id, branch_id);
            if (limit !== null && limit > 0) {
                const existingCount = await SessionModel.branchCountActiveSessionsForBatch(req.body.batch_id);
                if (existingCount + toCreate.length > limit)
                    return res.status(400).json({
                        success: false,
                        message: `Cannot add ${toCreate.length} new session(s). Batch allows a maximum of ${limit} sessions and currently has ${existingCount}.`,
                        errorType: "VALIDATION_ERROR",
                    });
            }
        }

        const result = {
            success: true,
            message: "Sessions saved successfully",
            updated: [],
            created: {},
        };

        if (toUpdate.length > 0)
            result.updated = await SessionModel.branchBulkUpdateSessions(toUpdate, updated_by, branch_id);

        if (toCreate.length > 0) {
            const createResult = await SessionModel.branchBulkCreateSessions(
                req.body.batch_id, toCreate, updated_by, branch_id
            );
            result.created = { insertedRows: createResult.affectedRows };
        }

        return res.status(200).json(result);
    } catch (error) {
        return errorResponse(res, error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// BULK DELETE SESSIONS
// ─────────────────────────────────────────────────────────────────────────────

export const branchBulkDeleteSessions = async (req, res) => {
    try {
        const { ids } = req.body;
        const branch_id = req.branch_id;
        const user_id = req.user?.id || null;

        if (!user_id)
            return res.status(400).json({ success: false, message: "Unable to delete sessions." });
        if (!ids || !Array.isArray(ids) || ids.length === 0)
            return res.status(400).json({ success: false, message: "ids array is required." });

        const results = await SessionModel.branchBulkDeleteSessions(ids, user_id, branch_id);

        return res.status(200).json({
            success: true,
            message: "Sessions deleted successfully",
            results,
        });
    } catch (error) {
        return errorResponse(res, error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// UPDATE SINGLE SESSION
// ─────────────────────────────────────────────────────────────────────────────

export const branchUpdateSession = async (req, res) => {
    try {
        req.body.updated_by = req.user?.id || null;

        if (req.body.start_time && req.body.end_time) {
            if (timeToMinutes(req.body.start_time) >= timeToMinutes(req.body.end_time))
                return res.status(400).json({
                    success: false,
                    message: "Start time must be before end time.",
                });
        }

        await SessionModel.branchUpdateSessionRow(req.params.id, req.body, req.branch_id);

        return res.status(200).json({ success: true, message: "Session updated successfully" });
    } catch (error) {
        return errorResponse(res, error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET SESSIONS FOR A BATCH
// ─────────────────────────────────────────────────────────────────────────────

export const branchGetSessions = async (req, res) => {
    try {
        const data = await SessionModel.branchGetSessionsByBatchId(
            req.params.batchId,
            req.branch_id
        );
        return res.status(200).json({ success: true, data });
    } catch (error) {
        return errorResponse(res, error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE SINGLE SESSION
// ─────────────────────────────────────────────────────────────────────────────

export const branchRemoveSession = async (req, res) => {
    try {
        const userId = req.user?.id || null;
        if (!userId)
            return res.status(400).json({
                success: false,
                message: "Unable to delete session.",
            });

        await SessionModel.branchDeleteSessionRow(req.params.id, userId, req.branch_id);

        return res.status(200).json({ success: true, message: "Session deleted successfully" });
    } catch (error) {
        return errorResponse(res, error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET AVAILABLE TUTORS FOR A SESSION SLOT
// ─────────────────────────────────────────────────────────────────────────────

export const branchGetAvailableTutorsForSession = async (req, res) => {
    try {
        const { session_date, start_time, end_time, exclude_session_id } = req.query;

        if (!session_date || !start_time || !end_time)
            return res.status(400).json({
                success: false,
                message: "session_date, start_time, and end_time are required.",
            });

        const tutors = await SessionModel.branchGetAvailableTutors({
            session_date,
            start_time,
            end_time,
            branch_id: req.branch_id,
            exclude_session_id: exclude_session_id ? Number(exclude_session_id) : null,
        });

        return res.status(200).json({ success: true, data: tutors });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};