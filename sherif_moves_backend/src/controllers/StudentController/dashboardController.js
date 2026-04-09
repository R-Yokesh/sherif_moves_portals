import response from "../../helper/Response.js";
import * as DashboardModel from "../../models/StudentModels/dashboardModel.js";

/**
 * 🔹 Student Dashboard
 */
export const getStudentDashboard = async (req, res, next) => {
    try {

        const studentId = req.user.id;

        const data = await DashboardModel.getStudentDashboard(studentId);

        if (!data) {
            return response(req, res, "Student Dashboard", false, 404, null, "No active batch found");
        }

        return response(req, res, "Student Dashboard", true, 200, data, "Dashboard fetched successfully");

    } catch (err) {
        next(err);
    }
};


/**
 * 🔹 Student Session Detail
 */
export const getStudentSessionById = async (req, res, next) => {
    try {

        const studentId = req.user.id;
        const { session_id } = req.params;

        const session = await DashboardModel.getStudentSessionById(
            studentId,
            session_id
        );

        if (!session) {
            return response(req, res, "Student Session", false, 404, null, "Session not found");
        }

        return response(req, res, "Student Session", true, 200, session, "Session fetched successfully");

    } catch (err) {
        next(err);
    }
};