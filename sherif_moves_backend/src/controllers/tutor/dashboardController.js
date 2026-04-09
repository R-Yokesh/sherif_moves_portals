import response from "../../helper/Response.js";
import * as DashboardModel from "../../models/tutor/dashboardModel.js";

export const getTutorDashboard = async (req, res, next) => {
    try {
        const tutorId = req.user.id;
        const branchId = req.branch_id;

        const data = await DashboardModel.getTutorDashboard(
            tutorId,
            branchId
        );

        if (!data) return response(req, res, "Tutor Dashboard", false, 404, null, "Tutor not found");

        return response(
            req,
            res,
            "Tutor Dashboard",
            true,
            200,
            data,
            "Dashboard fetched successfully"
        );
    } catch (err) {
        next(err);
    }
};