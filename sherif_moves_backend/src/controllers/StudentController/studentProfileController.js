import studentProfileModel from "../../models/StudentModels/studentProfileModel.js";
import response from "../../helper/Response.js";

// ─────────────────────────────────────────────────────────────────────────────
// GET STUDENT PROFILE
// ─────────────────────────────────────────────────────────────────────────────

export const getStudentProfile = async (req, res, next) => {
  try {
    const student_id = req.user.id;

    // ── 1. Fetch profile ──────────────────────────────────────────────────────
    const profile = await studentProfileModel.getByUserId(student_id);

    if (!profile) {
      return response(
        req, res,
        "Student Profile Details",
        false, 404, null,
        "Student not found"
      );
    }

    // ── 2. Fetch attendance stats for the current month window ────────────────
    const attendanceStats = await studentProfileModel.getAttendanceStats(
      student_id,
      profile.batch_id
    );

    // ── 3. Check and award perfect attendance ONLY if the batch has ended ──────
    //
    //   • If the batch is still active  → skipped = true, nothing inserted
    //   • If the batch has ended        → evaluate full-batch attendance stats
    //     and INSERT IGNORE the achievement if criteria are met
    //
    const achievementResult =
      await studentProfileModel.checkAndAwardPerfectAttendance(
        student_id,
        profile.batch_id,
        profile.batch_end_date   // passed from the profile SELECT
      );

    // ── 4. Fetch all achievements (includes newly awarded one, if any) ─────────
    const achievements = await studentProfileModel.getAchievements(student_id);

    // ── 5. Build response payload ─────────────────────────────────────────────
    const payload = {
      profile_details: profile,
      attendance: attendanceStats,
      achievements,
    };

    // Show a congratulations banner only when the achievement was freshly awarded
    if (achievementResult.awarded) {
      payload.new_achievement = {
        type: "perfect_attendance",
        message: `🎉 Congratulations! You achieved 100% attendance for ${profile.batch_name}!`,
      };
    }

    return response(
      req, res,
      "Student Profile Details",
      true, 200,
      payload,
      "Student Profile Details fetched successfully"
    );
  } catch (err) {
    console.error("Get Student Profile Error:", err);
    next(err);
  }
};