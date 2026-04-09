import * as SessionModel from "../../models/AdminModels/sessionModel.js";

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/** Convert "HH:MM" or "HH:MM:SS" to minutes since midnight. */
const timeToMinutes = (time) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
};

/** Determine error type from message text. */
const classifyError = (message) => {
    if (message.includes("Conflict") || message.includes("Duplicate")) {
        return "SCHEDULING_CONFLICT";
    }
    if (
        message.includes("not found") ||
        message.includes("cannot be") ||
        message.includes("required") ||
        message.includes("mandatory") ||
        message.includes("Missing") ||
        message.includes("past") ||
        message.includes("completed")
    ) {
        return "VALIDATION_ERROR";
    }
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

export const saveBatchSessions = async (req, res) => {
    try {
        const { batch_id, branch_id, sessions } = req.body;
        const user_id = req.user?.id || null;

        if (!batch_id) return res.status(400).json({ success: false, message: "Batch ID is mandatory." });
        if (!branch_id) return res.status(400).json({ success: false, message: "Branch ID is mandatory." });
        if (!user_id) return res.status(400).json({ success: false, message: "User ID is mandatory." });

        if (!sessions || sessions.length === 0) {
            return res.status(400).json({ success: false, message: "Session data is required." });
        }

        // ── Check total_sessions limit ──────────────────────────────────────
        const limit = await SessionModel.getBatchSessionLimit(batch_id);
        if (limit !== null && limit > 0) {
            const existing = await SessionModel.countActiveSessionsForBatch(batch_id);
            if (existing + sessions.length > limit) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot add ${sessions.length} session(s). Batch allows a maximum of ${limit} sessions and currently has ${existing}.`,
                    errorType: "VALIDATION_ERROR",
                });
            }
        }

        // ── Per-session validation ──────────────────────────────────────────
        for (let i = 0; i < sessions.length; i++) {
            const s = sessions[i];

            if (!s.session_date || !s.start_time || !s.end_time) {
                return res.status(400).json({
                    success: false,
                    message: `Session ${i + 1}: session_date, start_time and end_time are required.`,
                });
            }

            const start = timeToMinutes(s.start_time);
            const end = timeToMinutes(s.end_time);

            if (start >= end) {
                return res.status(400).json({
                    success: false,
                    message: `Session ${i + 1}: Start time must be before end time.`,
                });
            }

            if (s.mode !== "pre_record" && !s.tutor_id) {
                return res.status(400).json({
                    success: false,
                    message: `Session ${i + 1}: tutor_id is required for non-pre_record sessions.`,
                });
            }
        }

        const result = await SessionModel.bulkCreateSessions(batch_id, sessions, user_id, branch_id);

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
// BULK UPDATE SESSIONS
// ─────────────────────────────────────────────────────────────────────────────

export const bulkUpdateSessions = async (req, res) => {
    try {
        const { sessions, batch_id, branch_id } = req.body;
        const updated_by = req.user?.id || null;

        if (!updated_by) {
            return res.status(400).json({ success: false, message: "Invalid login." });
        }

        if (!sessions || !Array.isArray(sessions) || sessions.length === 0) {
            return res.status(400).json({ success: false, message: "sessions array is required." });
        }

        // ── Split into existing (has id) and new (no id) ────────────────────
        const toUpdate = [];
        const toCreate = [];

        for (let i = 0; i < sessions.length; i++) {
            const s = sessions[i];

            // Time order check applies to all sessions that provide times
            if (s.start_time && s.end_time) {
                const start = timeToMinutes(s.start_time);
                const end = timeToMinutes(s.end_time);

                if (start >= end) {
                    return res.status(400).json({
                        success: false,
                        message: `Session at index ${i}: Start time must be before end time.`,
                    });
                }
            }

            if (s.id) {
                toUpdate.push(s);
            } else {
                // New session — validate required fields before queuing for insert
                if (!s.session_date || !s.start_time || !s.end_time) {
                    return res.status(400).json({
                        success: false,
                        message: `New session at index ${i}: session_date, start_time and end_time are required.`,
                    });
                }

                if (s.mode !== "pre_record" && !s.tutor_id) {
                    return res.status(400).json({
                        success: false,
                        message: `New session at index ${i}: tutor_id is required for non-pre_record sessions.`,
                    });
                }

                toCreate.push(s);
            }
        }

        // ── batch_id + branch_id required when inserting new sessions ─────────
        if (toCreate.length > 0 && (!batch_id || !branch_id)) {
            return res.status(400).json({
                success: false,
                message: "batch_id and branch_id are required in the request body when adding new sessions.",
            });
        }

        // ── Check total_sessions limit for newly added sessions ───────────────
        if (toCreate.length > 0) {
            const limit = await SessionModel.getBatchSessionLimit(batch_id);
            if (limit !== null && limit > 0) {
                const existingCount = await SessionModel.countActiveSessionsForBatch(batch_id);
                if (existingCount + toCreate.length > limit) {
                    return res.status(400).json({
                        success: false,
                        message: `Cannot add ${toCreate.length} new session(s). Batch allows a maximum of ${limit} sessions and currently has ${existingCount}.`,
                        errorType: "VALIDATION_ERROR",
                    });
                }
            }
        }

        const result = {
            success: true,
            message: "Sessions saved successfully",
            updated: [],
            created: {},
        };

        // ── Update existing sessions ──────────────────────────────────────────
        if (toUpdate.length > 0) {
            result.updated = await SessionModel.bulkUpdateSessions(toUpdate, updated_by);
        }

        // ── Insert new sessions ───────────────────────────────────────────────
        if (toCreate.length > 0) {
            const createResult = await SessionModel.bulkCreateSessions(
                batch_id,
                toCreate,
                updated_by,
                branch_id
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

export const bulkDeleteSessions = async (req, res) => {
    try {
        const { ids } = req.body;
        const user_id = req.user?.id || null;

        if (!user_id) {
            return res.status(400).json({ success: false, message: "user_id is required." });
        }

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({ success: false, message: "ids array is required." });
        }

        const results = await SessionModel.bulkDeleteSessions(ids, user_id);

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

export const updateSession = async (req, res) => {
    try {
        const sessionId = req.params.id;
        if (!sessionId) {
            return res.status(400).json({ success: false, message: "Session ID is required." });
        }

        if (req.body.start_time && req.body.end_time) {
            const start = timeToMinutes(req.body.start_time);
            const end = timeToMinutes(req.body.end_time);
            if (start >= end) {
                return res.status(400).json({
                    success: false,
                    message: "Start time must be before end time.",
                });
            }
        }

        req.body.updated_by = req.user?.id || null;

        await SessionModel.updateSessionRow(sessionId, req.body);

        return res.status(200).json({ success: true, message: "Session updated successfully" });
    } catch (error) {
        return errorResponse(res, error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET SESSIONS FOR A BATCH
// GET /api/admin/sessions/list/:batchId
// ─────────────────────────────────────────────────────────────────────────────

export const getSessions = async (req, res) => {
    try {
        const data = await SessionModel.getSessionsByBatchId(req.params.batchId);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE SINGLE SESSION
// ─────────────────────────────────────────────────────────────────────────────

export const removeSession = async (req, res) => {
    try {
        const userID = req.user?.id || req.body?.user_id || null;
        if (!userID) {
            return res.status(400).json({
                success: false,
                message: "user_id is required to delete a session.",
            });
        }

        await SessionModel.deleteSessionRow(req.params.id, userID);

        return res.status(200).json({ success: true, message: "Session deleted successfully" });
    } catch (error) {
        return errorResponse(res, error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET AVAILABLE TUTORS FOR A SESSION SLOT
// ─────────────────────────────────────────────────────────────────────────────

export const getAvailableTutorsForSession = async (req, res) => {
    try {
        const { session_date, start_time, end_time, exclude_session_id } = req.query;

        if (!session_date || !start_time || !end_time) {
            return res.status(400).json({
                success: false,
                message: "session_date, start_time, and end_time are required.",
            });
        }

        // Validate time order
        const start = timeToMinutes(start_time);
        const end   = timeToMinutes(end_time);
        if (start >= end) {
            return res.status(400).json({
                success: false,
                message: "start_time must be before end_time.",
            });
        }

        const tutors = await SessionModel.getAvailableTutorsForSession({
            session_date,
            start_time,
            end_time,
            exclude_session_id: exclude_session_id ? Number(exclude_session_id) : null,
        });

        return res.status(200).json({ success: true, data: tutors });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};