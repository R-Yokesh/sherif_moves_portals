import response from "../../helper/Response.js";
import * as SessionModel from "../../models/tutor/sessionModel.js";

// 🔹 Get Sessions (Filtered)
export const getTutorSessions = async (req, res, next) => {
    try {

        const tutorId = req.user.id;
        const branchId = req.branch_id;
        const filters = req.body || {};

        const data = await SessionModel.getTutorSessions(
            tutorId,
            branchId,
            filters
        );

        return response(req, res, "Tutor Sessions", true, 200, data, "Sessions fetched successfully");

    } catch (err) {
        next(err);
    }
};

// 🔹 Get Single Session View
export const getTutorSessionById = async (req, res, next) => {
    try {

        const tutorId = req.user.id;
        const branchId = req.user.branch_id || null;

        const { batch_id, session_id } = req.params;

        if (!batch_id || !session_id) {
            return response(
                req,
                res,
                "Tutor Session",
                false,
                400,
                null,
                "Batch ID and Session ID are required"
            );
        }

        const session = await SessionModel.getTutorSessionById(
            tutorId,
            branchId,
            batch_id,
            session_id
        );

        if (!session) {
            return response(
                req,
                res,
                "Tutor Session",
                false,
                404,
                null,
                "Session not found or unauthorized"
            );
        }

        return response(
            req,
            res,
            "Tutor Session",
            true,
            200,
            session,
            "Session fetched successfully"
        );

    } catch (err) {
        next(err);
    }
};