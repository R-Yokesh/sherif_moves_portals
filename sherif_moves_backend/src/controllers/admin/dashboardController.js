import * as DashboardModel from "../../models/AdminModels/dashboardModel.js";
import response from "../../helper/Response.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await DashboardModel.getAdminStats();
    
    return response(
      req, 
      res, 
      "Dashboard Stats", 
      true, 
      200, 
      stats, 
      "Dashboard statistics fetched successfully"
    );
  } catch (err) {
    next(err);
  }
};
export const getUpcomingSessions = async (req, res) => {
  try {
    const sessions = await DashboardModel.getUpcomingSessionsModel();

    return res.status(200).json({
      success: true,
      message: "Upcoming sessions fetched successfully",
      data: sessions,
    });
  } catch (error) {
    console.error("Error fetching upcoming sessions:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};