import feedbackModel from "../../models/tutor/feedbackModel.js";
import response from "../../helper/Response.js";

// 🔹 Create Feedback
export const createFeedback = async (req, res, next) => {
  try {
    const tutor_id = req.user.id;
    const { student_id, batch_id, rating, comments } = req.body;

    if (!student_id || !batch_id || !rating) {
      return response(req, res, "Create Feedback", false, 400, null, "Missing required fields");
    }

    const feedbackId = await feedbackModel.createFeedback({
      student_id,
      tutor_id,
      batch_id,
      rating,
      comments,
    });

    return response(
      req,
      res,
      "Create Feedback",
      true,
      201,
      { feedback_id: feedbackId },
      "Feedback created successfully"
    );
  } catch (err) {
    console.error("Create Feedback Error:", err);
    next(err);
  }
};

// 🔹 Get Feedback List
export const getFeedbackList = async (req, res, next) => {
  try {
    const { student_id } = req.params;

    const feedbackList = await feedbackModel.getFeedbackByStudent(student_id);

    return response(
      req,
      res,
      "Feedback List",
      true,
      200,
      feedbackList,
      "Feedback list fetched successfully"
    );
  } catch (err) {
    console.error("Get Feedback List Error:", err);
    next(err);
  }
};