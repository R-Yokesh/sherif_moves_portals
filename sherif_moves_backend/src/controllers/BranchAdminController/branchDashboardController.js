import * as BranchDashboardModel from "../../models/BranchAdminModels/branchDashboardModel.js";
import response from "../../helper/Response.js";

/**
 * GET BRANCH DASHBOARD
 */
export const getBranchDashboard = async (req, res, next) => {
  try {

    const branchId = req.user.branch_id;

    const stats = await BranchDashboardModel.getBranchStats(branchId);
    const upcomingSessions =
      await BranchDashboardModel.getBranchUpcomingSessions(branchId);

    const dashboardData = {
      ...stats,
      upcoming_sessions: upcomingSessions,
    };

    return response(
      req,
      res,
      "Branch Dashboard",
      true,
      200,
      dashboardData,
      "Branch dashboard fetched successfully"
    );

  } catch (err) {
    next(err);
  }
};