import {
    getStudentResultsModel,
    getStudentResultDetailModel,
    getStudentSummaryModel,
} from "../../models/StudentModels/studentassessmentModel.js";

// const groupIntoAttempts = (rows) => {
//     const attempts = {};

//     rows.forEach((r) => {
//         // Key by ISO timestamp so each re-assessment is a separate attempt
//         const key = new Date(r.created_at).toISOString();

//         if (!attempts[key]) {
//             attempts[key] = {
//                 submitted_at:         r.created_at,
//                 assessment_title:     r.assessment_title,
//                 assessment_description: r.assessment_description,
//                 batch_name:           r.batch_name,
//                 rated_by:             r.rated_by_name,
//                 sections:             {},
//             };
//         }

//         if (!attempts[key].sections[r.section_id]) {
//             attempts[key].sections[r.section_id] = {
//                 section_id:   r.section_id,
//                 section_name: r.section_name,
//                 questions:    [],
//             };
//         }

//         attempts[key].sections[r.section_id].questions.push({
//             question_id:   r.question_id,
//             question_text: r.question_text,
//             rating:        r.rating,
//         });
//     });

//     // Convert nested objects → clean arrays
//     return Object.values(attempts).map((attempt) => ({
//         ...attempt,
//         sections: Object.values(attempt.sections).map((sec) => ({
//             ...sec,
//             avg_rating: parseFloat(
//                 (
//                     sec.questions.reduce((sum, q) => sum + (q.rating || 0), 0) /
//                     sec.questions.length
//                 ).toFixed(2)
//             ),
//         })),
//     }));
// };


export const getStudentResults = async (req, res, next) => {
    try {
        const studentId    = req.user.id;                  
        const { batch_id, assessment_id } = req.query;

        const rows = await getStudentResultsModel({
            studentId,
            batchId:      batch_id     || null,
            assessmentId: assessment_id || null,
        });

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "No completed assessments found",
            });
        }

        return res.status(200).json({
            success: true,
            count:   rows.length,
            data:    rows,
        });
    } catch (err) {
        next(err);
    }
};


const groupIntoAttempts = (rows) => {
    const attemptsMap = {};

    rows.forEach((r) => {
        // keying by attempt_no ensures Attempt 1 and Attempt 2 stay separate
        const attemptKey = r.attempt_no;

        if (!attemptsMap[attemptKey]) {
            attemptsMap[attemptKey] = {
                attempt_no: r.attempt_no,
                assessment_date: r.created_at,
                status: r.status,
                assessment_title: r.assessment_title,
                rated_by: r.rated_by_name,
                sections: {},
            };
        }

        if (!attemptsMap[attemptKey].sections[r.section_id]) {
            attemptsMap[attemptKey].sections[r.section_id] = {
                section_id: r.section_id,
                section_name: r.section_name,
                questions: [],
            };
        }

        // Add the question to the specific attempt and specific section
        attemptsMap[attemptKey].sections[r.section_id].questions.push({
            question_id: r.question_id,
            question_text: r.question_text,
            rating: r.rating,
        });
    });

    // Convert the map to an array and sort by attempt_no descending
    return Object.values(attemptsMap)
        .map((attempt) => ({
            ...attempt,
            sections: Object.values(attempt.sections).map((sec) => ({
                ...sec,
                avg_rating: parseFloat(
                    (
                        sec.questions.reduce((sum, q) => sum + (parseFloat(q.rating) || 0), 0) /
                        sec.questions.length
                    ).toFixed(2)
                ),
            })),
        }))
        .sort((a, b) => b.attempt_no - a.attempt_no);
};

export const getStudentResultDetail = async (req, res, next) => {
    try {
        const studentId = req.user.id;
        const { assessment_id } = req.params;
        const { batch_id } = req.query;

        const rows = await getStudentResultDetailModel({
            studentId,
            batchId: batch_id,
            assessmentId: assessment_id,
        });

        if (!rows.length) {
            return res.status(404).json({ success: false, message: "No results found" });
        }

        const history = groupIntoAttempts(rows);

        return res.status(200).json({
            success: true,
            data: {
                student_id: rows[0].student_id,
                student_name: rows[0].student_name,
                assessment_id: parseInt(assessment_id),
                batch_name: rows[0].batch_name,
                average_rating: rows[0].average_rating,
                percentage: rows[0].percentage,
                history: history,
            },
        });
    } catch (err) {
        next(err);
    }
};

export const getStudentSummary = async (req, res, next) => {
    try {
        const studentId = req.user.id;

        const summary = await getStudentSummaryModel({ studentId });

        if (!summary) {
            return res.status(404).json({
                success: false,
                message: "No assessment data found for this student",
            });
        }

        // batch_breakdown comes back as a JSON string from MySQL JSON_ARRAYAGG
        if (typeof summary.batch_breakdown === "string") {
            try {
                summary.batch_breakdown = JSON.parse(summary.batch_breakdown);
            } catch {
                summary.batch_breakdown = [];
            }
        }

        return res.status(200).json({
            success: true,
            data:    summary,
        });
    } catch (err) {
        next(err);
    }
};