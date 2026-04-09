import studentPaymentModel from "../../models/StudentModels/studentPaymentModel.js";
import response from "../../helper/Response.js";

export const getStudentPayments = async (req, res, next) => {
  try {
    // Student ID from JWT
    const student_id = req.user.id;

    const { start_date, end_date, payment_status } = req.query;

    const filters = {
      start_date,
      end_date,
      payment_status,
    };

    const payments = await studentPaymentModel.getStudentPayments(
      student_id,
      filters,
    );

    return response(
      req,
      res,
      "Student Payment",
      true,
      200,
      payments,
      "Student payments fetched successfully",
    );
  } catch (err) {
    console.error("Get Student Payments Error:", err);
    next(err);
  }
};
