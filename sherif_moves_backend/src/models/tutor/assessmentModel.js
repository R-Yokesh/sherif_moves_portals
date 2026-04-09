import db from "../../config/db.js";

const safeParse = (data) => {
    try {
        if (!data) return [];
        return typeof data === "string" ? JSON.parse(data) : data;
    } catch (err) {
        return [];
    }
};

export const getTutorBatches = async (tutorId, branchId) => {
    let sql = `
        SELECT 
            mb.id,
            mb.batch_name,
            mb.level AS batch_level,
            COALESCE(ml.name, mb.level) AS batch_level_name,
            ml.image AS batch_level_image,
            mt.tutor_name,

            -- Student Count
            (
                SELECT COUNT(*) 
                FROM master_students mst
                LEFT JOIN master_level lvl ON lvl.id = mst.level
                WHERE mst.batch_id = mb.id
                  AND mst.is_active = 1
                  AND lvl.name = mb.level
            ) AS student_count,

            -- Students List WITH STATUS
            (
                SELECT JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'id', mst.id,
                        'student_name', mst.student_name,
                        'level', mst.level,
                        'level_name', COALESCE(lvl.name, mst.level),
                        'level_image', lvl.image,

                        -- IMPROVED STATUS LOGIC: Get the status of the LATEST record
                        'assessment_status',
                        COALESCE(
                            (
                                SELECT ar.status 
                                FROM assessment_ratings ar
                                WHERE ar.student_id = mst.id
                                  AND ar.batch_id = mb.id
                                ORDER BY ar.created_at DESC, ar.id DESC
                                LIMIT 1
                            ), 
                            'Pending'
                        )
                    )
                )
                FROM master_students mst
                LEFT JOIN master_level lvl ON lvl.id = mst.level
                WHERE mst.batch_id = mb.id
                  AND mst.is_active = 1
                  AND lvl.name = mb.level
            ) AS students

        FROM master_batches mb
        INNER JOIN master_tutors mt ON mb.tutor_id = mt.id
        LEFT JOIN master_level ml ON ml.name = mb.level
        WHERE mb.tutor_id = ?
    `;

    const params = [tutorId];
    if (branchId) {
        sql += ` AND mb.branch_id = ?`;
        params.push(branchId);
    }
    sql += ` ORDER BY mb.created_at DESC`;

    const [rows] = await db.execute(sql, params);

    return rows.map(row => ({
        ...row,
        students: safeParse(row.students) || []
    }));
};

export const getTutorBatchById = async (tutorId, branchId, batch_id) => {

    let batchSql = `
        SELECT 
            mb.*,
            mt.tutor_name,
            ml.image AS batch_level_image,

            -- Student Count
            (
                SELECT COUNT(*) 
                FROM master_students mst
                LEFT JOIN master_level lvl ON lvl.id = mst.level
                WHERE mst.batch_id = mb.id
                  AND mst.is_active = 1
                  AND lvl.name = mb.level
            ) AS student_count

        FROM master_batches mb
        INNER JOIN master_tutors mt ON mb.tutor_id = mt.id
        LEFT JOIN master_level ml ON ml.name = mb.level
        WHERE mb.id = ?
          AND mb.tutor_id = ?
    `;

    const batchParams = [batch_id, tutorId];

    if (branchId) {
        batchSql += ` AND mb.branch_id = ?`;
        batchParams.push(branchId);
    }

    const [batchRows] = await db.execute(batchSql, batchParams);

    if (!batchRows.length) return null;

    const batch = batchRows[0];

    // Students
    const [students] = await db.execute(
        `
        SELECT 
            mst.id,
            mst.student_name,
            mst.level,
            COALESCE(lvl.name, mst.level) AS level_name,
            lvl.image AS level_image

        FROM master_students mst
        LEFT JOIN master_level lvl ON lvl.id = mst.level

        WHERE mst.batch_id = ?
          AND mst.is_active = 1
          AND lvl.name = ?
        `,
        [batch_id, batch.level]
    );

    const [sessions] = await db.execute(
        `
        SELECT 
            ms.id,
            ms.session_date,
            ms.mode,
            ms.is_active,
            ms.video_id,
            ms.created_at,

            muv.video_title,
            muv.video_url,
            muv.thumbnail_url,
            muv.description AS video_description,
            muv.duration AS video_duration

        FROM master_sessions ms
        LEFT JOIN master_upload_videos muv 
            ON ms.video_id = muv.id 
            AND muv.is_active = 1

        WHERE ms.batch_id = ?
        ORDER BY ms.session_date ASC
        `,
        [batch_id]
    );

    const formattedSessions = sessions.map(session => ({
        id: session.id,
        session_date: session.session_date,
        mode: session.mode,
        is_active: session.is_active,
        created_at: session.created_at,
        video_available: !!session.video_id,
        video: session.video_id ? {
            id: session.video_id,
            title: session.video_title,
            url: session.video_url,
            thumbnail: session.thumbnail_url,
            description: session.video_description,
            duration: session.video_duration
        } : null
    }));

    return {
        ...batch,
        students,
        sessions: formattedSessions
    };
};

// export const insertAssessmentRatings = async (ratings, status = "completed") => {
//     if (!ratings?.length) return { affectedRows: 0 };

//     const connection = await db.getConnection();
//     try {
//         await connection.beginTransaction();

//         let totalAffectedRows = 0;

//         for (const rating of ratings) {
//             const [result] = await connection.execute(
//                 `INSERT INTO assessment_ratings 
//         (student_id, batch_id, assessment_id, section_id, question_id, rating, rated_by, status)
//         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
//                 [
//                     rating.student_id,
//                     rating.batch_id,
//                     rating.assessment_id,
//                     rating.section_id,
//                     rating.question_id,
//                     rating.rating,
//                     rating.rated_by,
//                     status // 👈 important
//                 ]
//             );
//             totalAffectedRows += result.affectedRows;
//         }

//         await connection.commit();
//         return { affectedRows: totalAffectedRows };
//     } catch (err) {
//         await connection.rollback();
//         throw err;
//     } finally {
//         connection.release();
//     }
// };



export const viewRatedAssessmentsByStudent = async (req, res, next) => {
    try {
        const tutorId = req.user.id;
        const { batch_id, assessment_id } = req.query;
        const { student_id } = req.params;

        const rows = await getAssessmentRatingsByStudent(tutorId, batch_id, assessment_id, student_id);
        if (!rows.length) return res.status(404).json({ success: false, message: "No ratings found" });

        const attempts = {};

        rows.forEach(r => {
            const timestamp = r.created_at.toISOString();

            if (!attempts[timestamp]) {
                attempts[timestamp] = {
                    submitted_at: r.created_at,
                    assessment_title: r.assessment_title,
                    sections: {}
                };
            }

            if (!attempts[timestamp].sections[r.section_id]) {
                attempts[timestamp].sections[r.section_id] = {
                    section_id: r.section_id,
                    section_name: r.section_name,
                    questions: []
                };
            }

            attempts[timestamp].sections[r.section_id].questions.push({
                question_id: r.question_id,
                question_text: r.question_text,
                rating: r.rating
            });
        });

        const formattedData = Object.values(attempts).map(attempt => ({
            ...attempt,
            sections: Object.values(attempt.sections)
        }));

        return res.status(200).json({
            success: true,
            student_id: rows[0].student_id,
            student_name: rows[0].student_name,
            history: formattedData
        });
    } catch (err) {
        next(err);
    }
};

export const getAssessmentRatingsByStudent = async (tutorId, batchId, assessmentId, studentId) => {
    const sql = `
    SELECT ar.id AS rating_id, ar.student_id, s.student_name, ar.batch_id, ar.assessment_id,
           a.title AS assessment_title, ar.section_id, sec.section_name,
           ar.question_id, q.question_text, ar.rating, ar.rated_by, t.tutor_name, ar.attempt_no, ar.status,
           ar.created_at, ar.updated_at,
           -- Summary fields
           sas.average_rating,
           sas.percentage
    FROM assessment_ratings ar
    INNER JOIN master_students s ON ar.student_id = s.id
    INNER JOIN assessment_sections sec ON ar.section_id = sec.id
    INNER JOIN assessment_questions q ON ar.question_id = q.id
    INNER JOIN assessments a ON ar.assessment_id = a.id
    INNER JOIN master_tutors t ON ar.rated_by = t.id
    LEFT JOIN student_assessment_summaries sas ON (
        sas.student_id = ar.student_id AND 
        sas.batch_id = ar.batch_id AND 
        sas.assessment_id = ar.assessment_id
    )
    WHERE ar.rated_by = ? AND ar.batch_id = ? AND ar.assessment_id = ? AND ar.student_id = ?
    ORDER BY ar.created_at DESC, sec.id ASC, q.id ASC
  `;
    const [rows] = await db.execute(sql, [tutorId, batchId, assessmentId, studentId]);
    return rows;
};

// export const saveDraftModel = async ({ batch_id, assessment_id, student_id, ratings, rated_by }) => {
//     const connection = await db.getConnection();

//     try {
//         await connection.beginTransaction();

//         // 1. Loop through ratings and perform an UPSERT (Insert or Update)
//         for (const r of ratings) {
//             await connection.execute(
//                 `INSERT INTO assessment_ratings 
//                 (batch_id, assessment_id, student_id, section_id, question_id, rating, rated_by, status)
//                 VALUES (?, ?, ?, ?, ?, ?, ?, 'draft')
//                 ON DUPLICATE KEY UPDATE 
//                 rating = VALUES(rating),
//                 rated_by = VALUES(rated_by),
//                 status = 'draft',
//                 updated_at = CURRENT_TIMESTAMP`,
//                 [
//                     batch_id,
//                     assessment_id,
//                     student_id,
//                     r.section_id,
//                     r.question_id,
//                     r.rating || 0,
//                     rated_by
//                 ]
//             );
//         }

//         await connection.commit();
//         return { success: true };
//     } catch (err) {
//         await connection.rollback();
//         throw err;
//     } finally {
//         connection.release();
//     }
// };

export const getDraftAssessmentsModel = async ({
    tutorId,
    batch_id,
    assessment_id,
    student_id
}) => {
    let query = `
    SELECT 
      ar.batch_id,
      b.batch_name,
      ar.assessment_id,
      a.title AS assessment_title,
      ar.student_id,
      s.student_name,
      COUNT(ar.id) AS total_questions,
      MAX(ar.updated_at) AS last_updated
    FROM assessment_ratings ar
    JOIN master_batches b ON b.id = ar.batch_id
    JOIN assessments a ON a.id = ar.assessment_id
    JOIN master_students s ON s.id = ar.student_id
    WHERE ar.status = 'draft'
      AND ar.rated_by = ?
  `;

    const params = [tutorId];

    if (batch_id) {
        query += ` AND ar.batch_id = ?`;
        params.push(batch_id);
    }

    if (assessment_id) {
        query += ` AND ar.assessment_id = ?`;
        params.push(assessment_id);
    }

    if (student_id) {
        query += ` AND ar.student_id = ?`;
        params.push(student_id);
    }

    query += `
    GROUP BY ar.batch_id, ar.assessment_id, ar.student_id
    ORDER BY last_updated DESC
  `;

    const [rows] = await db.query(query, params);
    return rows;
};

export const getDraftAssessmentByIdModel = async (
    batch_id,
    assessment_id,
    student_id,
    tutorId
) => {
    const query = `
    SELECT 
      ar.batch_id,
      b.batch_name,
      ar.student_id,
      s.student_name,
      ar.assessment_id,
      a.title AS assessment_title,
      ar.section_id,
      sec.section_name,
      ar.question_id,
      q.question_text,
      ar.rating
    FROM assessment_ratings ar
    JOIN master_batches b ON b.id = ar.batch_id
    JOIN master_students s ON s.id = ar.student_id
    JOIN assessments a ON a.id = ar.assessment_id
    JOIN assessment_sections sec ON sec.id = ar.section_id
    JOIN assessment_questions q ON q.id = ar.question_id
    WHERE ar.status = 'draft'
      AND ar.batch_id = ?
      AND ar.assessment_id = ?
      AND ar.student_id = ?
      AND ar.rated_by = ?
    ORDER BY ar.section_id, ar.question_id
  `;

    const [rows] = await db.query(query, [
        batch_id,
        assessment_id,
        student_id,
        tutorId
    ]);

    return rows;
};

export const getDraftAssessmentDetails = async (req, res, next) => {
    try {
        const tutorId = req.user.id;
        const { batch_id, assessment_id, student_id } = req.query;

        if (!batch_id || !assessment_id || !student_id) {
            return res.status(400).json({
                success: false,
                message: "batch_id, assessment_id, student_id required",
            });
        }

        const rows = await getDraftAssessmentByIdModel(
            batch_id,
            assessment_id,
            student_id,
            tutorId
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Draft not found",
            });
        }

        const grouped = {};
        rows.forEach((r) => {
            if (!grouped[r.section_id]) {
                grouped[r.section_id] = {
                    section_id: r.section_id,
                    section_name: r.section_name,
                    questions: [],
                };
            }
            grouped[r.section_id].questions.push({
                question_id: r.question_id,
                question_text: r.question_text,
                rating: r.rating,
            });
        });

        return res.json({
            success: true,
            data: {
                batch_id: rows[0].batch_id,
                batch_name: rows[0].batch_name,
                student_id: rows[0].student_id,
                student_name: rows[0].student_name,
                assessment_id: rows[0].assessment_id,
                assessment_title: rows[0].assessment_title,
                sections: Object.values(grouped),
            },
        });
    } catch (err) {
        next(err);
    }
};


export const getCompletedAssessmentsModel = async ({
    tutorId,
    batch_id,
    assessment_id,
    student_id,
}) => {
    let query = `
    SELECT 
      ar.batch_id,
      mb.batch_name,
      ar.assessment_id,
      a.title AS assessment_title,
      ar.student_id,
      s.student_name,
      COUNT(ar.id)            AS total_questions,
      AVG(ar.rating)          AS avg_rating,
      MAX(ar.updated_at)      AS last_updated
    FROM assessment_ratings ar
    JOIN master_batches mb   ON mb.id = ar.batch_id
    JOIN assessments a        ON a.id  = ar.assessment_id
    JOIN master_students s    ON s.id  = ar.student_id
    WHERE ar.status = 'completed'
      AND ar.rated_by = ?
  `;

    const params = [tutorId];

    if (batch_id) {
        query += ` AND ar.batch_id = ?`;
        params.push(batch_id);
    }
    if (assessment_id) {
        query += ` AND ar.assessment_id = ?`;
        params.push(assessment_id);
    }
    if (student_id) {
        query += ` AND ar.student_id = ?`;
        params.push(student_id);
    }

    query += `
    GROUP BY ar.batch_id, ar.assessment_id, ar.student_id
    ORDER BY last_updated DESC
  `;

    const [rows] = await db.query(query, params);
    return rows;
};

// export const insertAssessmentRatings = async (ratings, status = "completed") => {
//     if (!ratings?.length) return { affectedRows: 0 };

//     const connection = await db.getConnection();
//     try {
//         await connection.beginTransaction();

//         let totalAffectedRows = 0;

//         for (const rating of ratings) {
//             /**
//              * 🔹 Logic Check:
//              * Look for an existing row that is currently in 'draft' status.
//              * If found, we overwrite that draft.
//              * If NOT found (even if a 'completed' one exists), we create a brand new row.
//              */
//             const [existingDraft] = await connection.execute(
//                 `SELECT id FROM assessment_ratings 
//                  WHERE student_id = ? 
//                    AND batch_id = ? 
//                    AND assessment_id = ? 
//                    AND question_id = ? 
//                    AND status = 'draft' 
//                  LIMIT 1`,
//                 [rating.student_id, rating.batch_id, rating.assessment_id, rating.question_id]
//             );

//             if (existingDraft.length > 0) {
//                 // Update the existing draft (This happens when saving a draft again, 
//                 // or when finally submitting a draft to 'completed')
//                 const [updateResult] = await connection.execute(
//                     `UPDATE assessment_ratings 
//                      SET rating = ?, status = ?, rated_by = ?, updated_at = NOW() 
//                      WHERE id = ?`,
//                     [rating.rating, status, rating.rated_by, existingDraft[0].id]
//                 );
//                 totalAffectedRows += updateResult.affectedRows;
//             } else {
//                 // No draft exists? Create a fresh record for history.
//                 const [insertResult] = await connection.execute(
//                     `INSERT INTO assessment_ratings 
//                     (student_id, batch_id, assessment_id, section_id, question_id, rating, rated_by, status)
//                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
//                     [
//                         rating.student_id,
//                         rating.batch_id,
//                         rating.assessment_id,
//                         rating.section_id,
//                         rating.question_id,
//                         rating.rating,
//                         rating.rated_by,
//                         status
//                     ]
//                 );
//                 totalAffectedRows += insertResult.affectedRows;
//             }
//         }

//         await connection.commit();
//         return { affectedRows: totalAffectedRows };
//     } catch (err) {
//         await connection.rollback();
//         throw err;
//     } finally {
//         connection.release();
//     }
// };



export const saveDraftModel = async ({ batch_id, assessment_id, student_id, ratings, rated_by }) => {

    const attemptNo = await getNextAttemptNumber(student_id, assessment_id, batch_id);

    const payload = ratings.map(r => ({
        student_id,
        batch_id,
        assessment_id,
        section_id: r.section_id,
        question_id: r.question_id,
        rating: r.rating || 0,
        rated_by,
        attempt_no: attemptNo
    }));

    return await insertAssessmentRatings(payload, "draft");
};


export const syncAssessmentSummary = async (studentId, batchId, assessmentId, status) => {
    const [rows] = await db.execute(
        `SELECT AVG(rating) as avg_rating FROM (
            SELECT rating, 
                   ROW_NUMBER() OVER (PARTITION BY question_id ORDER BY created_at DESC) as rn
            FROM assessment_ratings 
            WHERE student_id = ? 
              AND batch_id = ? 
              AND assessment_id = ? 
              AND status = 'completed'
        ) t WHERE rn = 1`,
        [studentId, batchId, assessmentId]
    );

    const avgRating = parseFloat(rows[0].avg_rating || 0);
    const percentage = (avgRating / 5) * 100;

    await db.execute(
        `INSERT INTO student_assessment_summaries 
        (student_id, batch_id, assessment_id, average_rating, percentage, status)
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
        average_rating = VALUES(average_rating), 
        percentage = VALUES(percentage), 
        status = VALUES(status)`,
        [studentId, batchId, assessmentId, avgRating, percentage, status]
    );
};


export const syncLevelProgress = async (studentId, batchId) => {
    const [batch] = await db.execute(`SELECT level FROM master_batches WHERE id = ?`, [batchId]);
    if (!batch.length) return;
    const levelName = batch[0].level;

    const [requiredAssessments] = await db.execute(
        `SELECT id FROM assessments WHERE level = ? AND is_active = 1`,
        [levelName]
    );
    const totalCount = requiredAssessments.length;

    const [summaries] = await db.execute(
        `SELECT assessment_id, percentage, status 
         FROM student_assessment_summaries 
         WHERE student_id = ? AND batch_id = ? AND status = 'completed'`,
        [studentId, batchId]
    );

    const completedCount = summaries.length;

    const isAllCompleted = (completedCount === totalCount && totalCount > 0);

    let allAboveEighty = true;
    let totalPercentageSum = 0;

    summaries.forEach(s => {
        const p = parseFloat(s.percentage);
        totalPercentageSum += p;
        if (p < 80) {
            allAboveEighty = false;
        }
    });

    const overallPercentage = totalCount > 0 ? (totalPercentageSum / totalCount) : 0;

    const isQualified = (isAllCompleted && allAboveEighty) ? 1 : 0;

    await db.execute(
        `INSERT INTO student_level_progress 
        (student_id, batch_id, level_name, total_assessments, completed_assessments, pending_assessments, overall_percentage, is_qualified)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
        total_assessments = VALUES(total_assessments),
        completed_assessments = VALUES(completed_assessments),
        pending_assessments = VALUES(pending_assessments),
        overall_percentage = VALUES(overall_percentage),
        is_qualified = VALUES(is_qualified)`,
        [
            studentId,
            batchId,
            levelName,
            totalCount,
            completedCount,
            totalCount - completedCount,
            overallPercentage,
            isQualified
        ]
    );

    // ─── AUTO RELEASE: if newly qualified, record the batch release ───────────
    if (isQualified) {
        await releaseBatchForStudent({
            studentId,
            batchId,
            levelName,
            overallPercentage,
            totalCount,
            completedCount
        });
    }

    return { isQualified, levelName, overallPercentage };
};


// ============================================================
// NEW: releaseBatchForStudent
// Records a batch_release row when the student is qualified.
// Does NOT move the student to a new level/batch.
// Uses INSERT IGNORE so repeated submissions don't duplicate.
// ============================================================
export const releaseBatchForStudent = async ({
    studentId,
    batchId,
    levelName,
    overallPercentage,
    totalCount,
    completedCount,
    releasedBy = null  // tutor id; optional — filled from ratings if null
}) => {
    // Resolve releasedBy from the most recent completed rating if not provided
    let tutorId = releasedBy;
    if (!tutorId) {
        const [tutorRow] = await db.execute(
            `SELECT rated_by FROM assessment_ratings
             WHERE student_id = ? AND batch_id = ? AND status = 'completed'
             ORDER BY updated_at DESC LIMIT 1`,
            [studentId, batchId]
        );
        tutorId = tutorRow.length ? tutorRow[0].rated_by : null;
    }

    if (!tutorId) return; // Safety guard — cannot release without a tutor reference

    // INSERT IGNORE → safe to call multiple times; only first qualified submission wins
    await db.execute(
        `INSERT IGNORE INTO batch_releases
         (student_id, batch_id, level_name, overall_percentage,
          total_assessments, completed_assessments, released_by, release_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'released')`,
        [
            studentId,
            batchId,
            levelName,
            overallPercentage,
            totalCount,
            completedCount,
            tutorId
        ]
    );
};


export const insertAssessmentRatings = async (ratings, status = "completed") => {
    if (!ratings?.length) return { affectedRows: 0 };

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const { student_id, batch_id, assessment_id } = ratings[0];

        const attemptNo = ratings[0].attempt_no
            ?? await getNextAttemptNumber(student_id, assessment_id, batch_id);

        await connection.execute(
            `DELETE FROM assessment_ratings 
             WHERE student_id = ? AND batch_id = ? AND assessment_id = ? 
               AND status = 'draft' AND attempt_no = ?`,
            [student_id, batch_id, assessment_id, attemptNo]
        );

        let totalAffectedRows = 0;

        for (const rating of ratings) {
            const [insertResult] = await connection.execute(
                `INSERT INTO assessment_ratings 
                (student_id, batch_id, assessment_id, section_id, question_id, rating, rated_by, status, attempt_no)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    rating.student_id,
                    rating.batch_id,
                    rating.assessment_id,
                    rating.section_id,
                    rating.question_id,
                    rating.rating,
                    rating.rated_by,
                    status,
                    attemptNo
                ]
            );
            totalAffectedRows += insertResult.affectedRows;
        }

        await connection.commit();

        if (status === "completed") {
            await syncAssessmentSummary(student_id, batch_id, assessment_id, "completed");
            // syncLevelProgress now handles batch release internally when is_qualified = 1
            await syncLevelProgress(student_id, batch_id);
        }

        return { success: true, affectedRows: totalAffectedRows, attempt_no: attemptNo };

    } catch (err) {
        await connection.rollback();
        console.error("Error in insertAssessmentRatings:", err);
        throw err;
    } finally {
        connection.release();
    }
};

export const getNextAttemptNumber = async (student_id, assessment_id, batch_id) => {
    const [draft] = await db.query(
        `SELECT attempt_no FROM assessment_ratings 
         WHERE student_id = ? AND assessment_id = ? AND batch_id = ? AND status = 'draft' 
         LIMIT 1`,
        [student_id, assessment_id, batch_id]
    );

    if (draft.length > 0) {
        return draft[0].attempt_no;
    }

    const [rows] = await db.query(
        `SELECT MAX(attempt_no) as max_attempt FROM assessment_ratings 
         WHERE student_id = ? AND assessment_id = ? AND batch_id = ?`,
        [student_id, assessment_id, batch_id]
    );

    return (rows[0].max_attempt || 0) + 1;
};

export const getBatchReleasesModel = async ({ student_id, batch_id, level_name } = {}) => {
    let query = `
        SELECT 
            br.id,
            br.student_id,
            s.student_name,
            br.batch_id,
            mb.batch_name,
            br.level_name,
            ml.image AS level_image,
            br.overall_percentage,
            br.total_assessments,
            br.completed_assessments,
            br.released_by,
            t.tutor_name AS released_by_name,
            br.release_status,
            br.released_at,
            br.notes
        FROM batch_releases br
        JOIN master_students s  ON s.id  = br.student_id
        JOIN master_batches mb  ON mb.id = br.batch_id
        JOIN master_tutors t    ON t.id  = br.released_by
        LEFT JOIN master_level ml ON ml.name = br.level_name
        WHERE 1 = 1
    `;

    const params = [];

    if (student_id) {
        query += ` AND br.student_id = ?`;
        params.push(student_id);
    }
    if (batch_id) {
        query += ` AND br.batch_id = ?`;
        params.push(batch_id);
    }
    if (level_name) {
        query += ` AND br.level_name = ?`;
        params.push(level_name);
    }

    query += ` ORDER BY br.released_at DESC`;

    const [rows] = await db.query(query, params);
    return rows;
};