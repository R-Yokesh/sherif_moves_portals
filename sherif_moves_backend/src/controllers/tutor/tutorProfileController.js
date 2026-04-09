import tutorProfileModel from "../../models/tutor/tutorProfileModel.js";
import response from "../../helper/Response.js";

export const getTutorProfile = async (req, res, next) => {
  try {
    const tutor_id = req.user.id;

    const basicInfo = await tutorProfileModel.getBasicInfo(tutor_id);

    if (!basicInfo) {
      return response(
        req,
        res,
        "Tutor Profile Details",
        false,
        404,
        null,
        "Tutor not found"
      );
    }

    const availability = await tutorProfileModel.getAvailability(tutor_id);
    const assignedBatches = await tutorProfileModel.getAssignedBatches(tutor_id);

    const schedule = availability.map((row) => ({
      day_name: row.day_name,
      start_time: row.start_time,
      end_time: row.end_time,
      mode: row.mode,
    }));

    const acceptNewSessions = basicInfo.accept_new_sessions === 1;

    const availabilityStartDate = availability[0]?.availability_start_date ?? null;
    const availabilityEndDate = availability[0]?.availability_end_date ?? null;

    return response(
      req,
      res,
      "Tutor Profile Details",
      true,
      200,
      {
        basic_info: {
          id: basicInfo.id,
          tutor_name: basicInfo.tutor_name,
          contact_number: basicInfo.contact_number,
          email: basicInfo.email,
          is_active: basicInfo.is_active,
          created_at: basicInfo.created_at,
        },
        availability: {
          start_date: availabilityStartDate,
          end_date: availabilityEndDate,
          accept_new_sessions: acceptNewSessions,
          schedule,
        },
        assigned_batches: {
          count: assignedBatches.length,
          batches: assignedBatches,
        },
      },
      "Tutor Profile Details fetched successfully"
    );
  } catch (err) {
    console.error("Get Tutor Profile Error:", err);
    next(err);
  }
};