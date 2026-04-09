import response from "../../helper/Response.js";
import db from "../../config/db.js";
import * as BatchModel from "../../models/tutor/assessmentModel.js";
import { insertAssessmentRatings } from "../../models/tutor/assessmentModel.js";

export const getTutorBatches = async (req, res, next) => {
  try {
    const tutorId = req.user.id;
    const branchId = req.user.branch_id || null;

    const batches = await BatchModel.getTutorBatches(tutorId, branchId);

    return response(
      req,
      res,
      "Tutor Batches",
      true,
      200,
      batches,
      "Batches fetched successfully"
    );

  } catch (err) {
    next(err);
  }
};


export const getAllTitle = async (req, res) => {
  try {
    // level field included so frontend can filter by it
    const [rows] = await db.query(
      `SELECT id AS assessment_id, title, level FROM assessments`
    );

    return response(req, res, 'Get-All-Assessment-Titles', true, 200, rows, "Titles fetched successfully");
  } catch (error) {
    console.error(error);
    return response(req, res, 'Get-All-Assessment-Titles', false, 500, {}, "Internal Server Error", error.message);
  }
};

export const getTutorBatchById = async (req, res, next) => {
  try {
    const tutorId = req.user.id;
    const branchId = req.user.branch_id || null;
    const { batch_id } = req.params;

    const batch = await BatchModel.getTutorBatchById(
      tutorId,
      branchId,
      batch_id
    );

    if (!batch) {
      return response(req, res, "Tutor Batch", false, 404, null, "Batch not found");
    }

    return response(
      req,
      res,
      "Tutor Batch",
      true,
      200,
      batch,
      "Batch details fetched successfully"
    );

  } catch (err) {
    next(err);
  }
};

// export const submitRatings = async (req, res, next) => {
//   try {
//     const { batch_id, assessment_id, student_id, ratings, save_as_draft } = req.body;
//     const tutor_id = req.user.id;

//     if (!batch_id || !assessment_id || !student_id || !ratings) {
//       return res.status(400).json({
//         success: false,
//         message: "Missing required fields"
//       });
//     }

//     const payload = ratings.map(r => ({
//       ...r,
//       student_id,
//       batch_id,
//       assessment_id,
//       rated_by: tutor_id
//     }));

//     const status = save_as_draft ? "draft" : "completed";

//     const result = await insertAssessmentRatings(payload, status);

//     return res.status(201).json({
//       success: true,
//       message: save_as_draft ? "Saved as draft" : "Submitted successfully",
//       insertedRows: result.affectedRows
//     });

//   } catch (error) {
//     next(error);
//   }
// };


export const viewRatedAssessmentsByStudent = async (req, res, next) => {
  try {
    const tutorId = req.user.id;
    const { batch_id, assessment_id } = req.query;
    const { student_id } = req.params;

    const rows = await BatchModel.getAssessmentRatingsByStudent(tutorId, batch_id, assessment_id, student_id);

    if (!rows.length) {
      return res.status(404).json({ success: false, message: "No ratings found" });
    }

    const attemptsMap = {};

    rows.forEach(r => {
      const attemptKey = r.attempt_no;

      if (!attemptsMap[attemptKey]) {
        attemptsMap[attemptKey] = {
          attempt_no: r.attempt_no,
          assessment_date: r.created_at,
          status: r.status,
          assessment_title: r.assessment_title,
          sections: {}
        };
      }

      if (!attemptsMap[attemptKey].sections[r.section_id]) {
        attemptsMap[attemptKey].sections[r.section_id] = {
          section_id: r.section_id,
          section_name: r.section_name,
          questions: []
        };
      }

      attemptsMap[attemptKey].sections[r.section_id].questions.push({
        question_id: r.question_id,
        question_text: r.question_text,
        rating: r.rating
      });
    });

    const history = Object.values(attemptsMap)
      .map(attempt => ({
        ...attempt,
        sections: Object.values(attempt.sections)
      }))
      .sort((a, b) => b.attempt_no - a.attempt_no);

    return res.status(200).json({
      success: true,
      data: {
        student_id: rows[0].student_id,
        student_name: rows[0].student_name,
        assessment_id: rows[0].assessment_id,
        average_rating: rows[0].average_rating,
        percentage: rows[0].percentage,
        history: history
      }
    });
  } catch (err) {
    next(err);
  }
};

// export const saveAssessmentDraft = async (req, res) => {
//   try {
//     const { batch_id, assessment_id, student_id, ratings } = req.body;
//     const tutorId = req.user?.id; // Extracted from auth middleware

//     if (!batch_id || !assessment_id || !student_id) {
//       return res.status(400).json({ success: false, message: "Missing required fields" });
//     }

//     await BatchModel.saveDraftModel({
//       batch_id,
//       assessment_id,
//       student_id,
//       ratings: ratings || [],
//       rated_by: tutorId // ✅ Properly passing the tutor id
//     });

//     return res.json({ success: true, message: "Draft updated successfully" });

//   } catch (error) {
//     console.error("Save Draft Error:", error);
//     return res.status(500).json({ success: false, message: "Internal server error" });
//   }
// };


export const getDraftAssessments = async (req, res, next) => {
  try {
    const tutorId = req.user.id;

    const { batch_id, assessment_id, student_id } = req.query;

    const drafts = await BatchModel.getDraftAssessmentsModel({
      tutorId,
      batch_id,
      assessment_id,
      student_id
    });

    return res.status(200).json({
      success: true,
      message: "Draft assessments fetched successfully",
      data: drafts
    });

  } catch (error) {
    console.error("Get Draft Assessments Error:", error);
    next(error);
  }
};

export const getDraftAssessmentById = async (req, res, next) => {
  try {
    const tutorId = req.user.id;
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Draft ID is required"
      });
    }

    const data = await BatchModel.getDraftAssessmentByIdModel(id, tutorId);

    if (!data || data.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Draft not found"
      });
    }

    const grouped = {};

    data.forEach((row) => {
      if (!grouped[row.section_id]) {
        grouped[row.section_id] = {
          section_id: row.section_id,
          section_name: row.section_name,
          questions: []
        };
      }

      grouped[row.section_id].questions.push({
        question_id: row.question_id,
        question_text: row.question_text,
        rating: row.rating
      });
    });

    return res.status(200).json({
      success: true,
      data: {
        batch_id: data[0].batch_id,
        batch_name: data[0].batch_name,
        student_id: data[0].student_id,
        student_name: data[0].student_name,
        assessment_id: data[0].assessment_id,
        assessment_title: data[0].assessment_title,
        sections: Object.values(grouped)
      }
    });

  } catch (error) {
    console.error("Get Draft By ID Error:", error);
    next(error);
  }
};

export const getCompletedAssessments = async (req, res, next) => {
  try {
    const tutorId = req.user.id;
    const { batch_id, assessment_id, student_id } = req.query;

    const list = await BatchModel.getCompletedAssessmentsModel({
      tutorId,
      batch_id,
      assessment_id,
      student_id,
    });

    return res.status(200).json({
      success: true,
      message: "Completed assessments fetched successfully",
      data: list,
    });
  } catch (error) {
    console.error("Get Completed Assessments Error:", error);
    next(error);
  }
};

export const submitRatings = async (req, res, next) => {
  try {
    const { batch_id, assessment_id, student_id, ratings, save_as_draft } = req.body;
    const tutor_id = req.user.id;

    if (!batch_id || !assessment_id || !student_id || !ratings) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const status = save_as_draft ? "draft" : "completed";

    const payload = ratings.map(r => ({
      ...r,
      student_id,
      batch_id,
      assessment_id,
      rated_by: tutor_id,
    }));

    const result = await BatchModel.insertAssessmentRatings(payload, status);

    return res.status(200).json({
      success: true,
      message: status === "draft" ? "Draft saved" : `Attempt #${result.attempt_no} submitted`,
      attempt_no: result.attempt_no
    });

  } catch (error) {
    next(error);
  }
};

export const saveAssessmentDraft = async (req, res, next) => {
  try {
    const { batch_id, assessment_id, student_id, ratings } = req.body;
    const tutorId = req.user?.id;

    if (!batch_id || !assessment_id || !student_id) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    await BatchModel.saveDraftModel({
      batch_id,
      assessment_id,
      student_id,
      ratings: ratings || [],
      rated_by: tutorId
    });

    return res.json({ success: true, message: "Draft updated successfully" });

  } catch (error) {
    next(error);
  }
};


// ============================================================
// NEW CONTROLLER: getBatchReleases
// GET /tutor/assessments/batch-releases
// Query params (all optional): student_id, batch_id, level_name
//
// Returns the list of batch release records — one row per
// (student, batch) combination where is_qualified was 1.
// Does NOT change student level/batch; read-only.
// ============================================================
export const getBatchReleases = async (req, res, next) => {
  try {
    const { student_id, batch_id, level_name } = req.query;

    const releases = await BatchModel.getBatchReleasesModel({
      student_id,
      batch_id,
      level_name
    });

    return res.status(200).json({
      success: true,
      message: "Batch releases fetched successfully",
      data: releases
    });

  } catch (error) {
    console.error("Get Batch Releases Error:", error);
    next(error);
  }
};