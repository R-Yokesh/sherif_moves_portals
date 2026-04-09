import response from "../../helper/Response.js";
import * as ScheduleModel from "../../models/StudentModels/scheduleModel.js";

/**
 * 🔹 Student Monthly Schedule
 */
export const getStudentSchedule = async (req, res, next) => {
    try {

        const studentId = req.user.id;
        const { month, year } = req.body;

        if (!month || !year) {
            return response(
                req,
                res,
                "Student Schedule",
                false,
                400,
                null,
                "Month and Year are required"
            );
        }

        const schedule = await ScheduleModel.getStudentMonthlySchedule(
            studentId,
            month,
            year
        );

        return response(
            req,
            res,
            "Student Schedule",
            true,
            200,
            {
                month,
                year,
                total_sessions: schedule.length,
                sessions: schedule
            },
            "Schedule fetched successfully"
        );

    } catch (err) {
        next(err);
    }
};