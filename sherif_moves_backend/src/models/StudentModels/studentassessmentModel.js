import db from "../../config/db.js";


export const getStudentResultsModel = async ({ studentId, batchId, assessmentId }) => {
    let query = `
        SELECT
            ar.batch_id,
            mb.batch_name,
            ar.assessment_id,
            a.title                  AS assessment_title,
            a.description            AS assessment_description,
            COUNT(ar.id)             AS total_questions,
            ROUND(AVG(ar.rating), 2) AS avg_rating,
            MAX(ar.rating)           AS max_rating,
            MIN(ar.rating)           AS min_rating,
            MAX(ar.updated_at)       AS completed_at,
            t.tutor_name             AS rated_by_name
        FROM assessment_ratings ar
        JOIN master_batches   mb ON mb.id  = ar.batch_id
        JOIN assessments       a  ON a.id   = ar.assessment_id
        JOIN master_tutors     t  ON t.id   = ar.rated_by
        WHERE ar.student_id = ?
          AND ar.status     = 'completed'
    `;

    const params = [studentId];

    if (batchId) {
        query += ` AND ar.batch_id = ?`;
        params.push(batchId);
    }
    if (assessmentId) {
        query += ` AND ar.assessment_id = ?`;
        params.push(assessmentId);
    }

    query += `
        GROUP BY ar.batch_id, ar.assessment_id, ar.rated_by
        ORDER BY completed_at DESC
    `;

    const [rows] = await db.query(query, params);
    return rows;
};


export const getStudentResultDetailModel = async ({ studentId, batchId, assessmentId }) => {
    const query = `
        SELECT
            ar.id AS rating_id,
            ar.student_id,
            s.student_name,     -- Added this
            ar.batch_id,
            mb.batch_name,
            ar.assessment_id,
            ar.attempt_no,      -- CRITICAL for separating attempts
            ar.status,
            a.title AS assessment_title,
            ar.section_id,
            sec.section_name,
            ar.question_id,
            q.question_text,
            ar.rating,
            t.tutor_name AS rated_by_name,
            ar.created_at,
            sas.average_rating,
            sas.percentage
        FROM assessment_ratings ar
        JOIN master_students s ON s.id = ar.student_id
        JOIN master_batches mb ON mb.id = ar.batch_id
        JOIN assessments a ON a.id = ar.assessment_id
        JOIN assessment_sections sec ON sec.id = ar.section_id
        JOIN assessment_questions q ON q.id = ar.question_id
        JOIN master_tutors t ON t.id = ar.rated_by
        LEFT JOIN student_assessment_summaries sas ON (
            sas.student_id = ar.student_id AND 
            sas.batch_id = ar.batch_id AND 
            sas.assessment_id = ar.assessment_id
        )
        WHERE ar.student_id = ?
          AND ar.batch_id = ?
          AND ar.assessment_id = ?
          AND ar.status = 'completed'
        ORDER BY ar.attempt_no DESC, sec.id ASC, q.id ASC
    `;

    const [rows] = await db.query(query, [studentId, batchId, assessmentId]);
    return rows;
};


export const getStudentSummaryModel = async ({ studentId }) => {
    // ── Query 1: scalar aggregates ──────────────────────────────────────────
    const [overallRows] = await db.query(
        `SELECT
            COUNT(DISTINCT ar.assessment_id)  AS total_assessments,
            COUNT(DISTINCT ar.batch_id)       AS total_batches,
            COUNT(ar.id)                      AS total_questions_rated,
            ROUND(AVG(ar.rating), 2)          AS overall_avg_rating,
            MAX(ar.updated_at)                AS last_assessment_date
        FROM assessment_ratings ar
        WHERE ar.student_id = ?
          AND ar.status     = 'completed'`,
        [studentId]
    );

    if (!overallRows[0] || overallRows[0].total_assessments === 0) return null;

    // ── Query 2: per-batch breakdown (plain GROUP BY, no nested aggregates) ─
    const [batchRows] = await db.query(
        `SELECT
            ar.batch_id,
            mb.batch_name,
            ROUND(AVG(ar.rating), 2) AS avg_rating,
            COUNT(ar.id)             AS count
        FROM assessment_ratings ar
        JOIN master_batches mb ON mb.id = ar.batch_id
        WHERE ar.student_id = ?
          AND ar.status     = 'completed'
        GROUP BY ar.batch_id, mb.batch_name
        ORDER BY avg_rating DESC`,
        [studentId]
    );

    return {
        ...overallRows[0],
        batch_breakdown: batchRows,   // already a plain array, no JSON.parse needed
    };
};