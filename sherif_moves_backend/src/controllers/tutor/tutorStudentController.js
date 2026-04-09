import response from "../../helper/Response.js";
import tutorStudentModel from "../../models/tutor/tutorStudentModel.js";

/**
 * 🔹 Get Student Profile Details (for Tutor)
 *
 * Returns:
 *  - Student Info    : name, gender, parent contact, attendance %
 *  - Assessment History : batch, month, score %, comments
 *  - Feedback Log    : batch, date, rating (x/5), comments
 *
 * Route: GET /api/tutor/students/:student_id
 */
export const getStudentDetails = async (req, res, next) => {
  try {
    const tutorId  = req.user.id;
    const branchId = req.user.branch_id || null;
    const { student_id } = req.params;

    if (!student_id) {
      return response(
        req, res,
        "Student Profile",
        false, 400, null,
        "student_id is required"
      );
    }

    // ── 1. Student Info + Attendance ──────────────────────────────────────
    const student = await tutorStudentModel.getStudentProfile(
      tutorId,
      branchId,
      student_id
    );

    if (!student) {
      return response(
        req, res,
        "Student Profile",
        false, 404, null,
        "Student not found or not assigned to you"
      );
    }

    // ── 2. Assessment History ─────────────────────────────────────────────
    const assessmentHistory = await tutorStudentModel.getStudentAssessmentHistory(
      tutorId,
      student_id
    );

    // ── 3. Feedback Log ───────────────────────────────────────────────────
    const feedbackLog = await tutorStudentModel.getStudentFeedbackLog(
      tutorId,
      student_id
    );

    // ── Compose Response ──────────────────────────────────────────────────
    const data = {
      student_info: {
        id:                  student.id,
        student_name:        student.student_name,
        gender:              student.gender,
        mobile_no:           student.mobile_no,
        parental_number:     student.parental_number,
        email:               student.email,
        date_of_birth:       student.date_of_birth,
        age:                 student.age,
        experience:          student.experience,
        payment_status:      student.payment_status,
        batch_id:            student.batch_id,
        batch_name:          student.batch_name,
        level:               student.level,
        total_sessions:      student.total_sessions,
        attended_sessions:   student.attended_sessions,
        attendance_percentage: student.attendance_percentage ?? 0,
      },
      assessment_history: assessmentHistory,
      feedback_log:       feedbackLog,
    };

    return response(
      req, res,
      "Student Profile",
      true, 200,
      data,
      "Student profile fetched successfully"
    );

  } catch (err) {
    console.error("Get Student Details Error:", err);
    next(err);
  }
};