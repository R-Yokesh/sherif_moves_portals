import db from "../../config/db.js";

export const getTutorBatches = async (tutorId, branchId, filters = {}) => {

    let sql = `
        SELECT 
            mb.id,
            mb.batch_name,
            mb.level,
            mb.start_date,
            mb.end_date,
            mb.is_active,
            mb.created_at,

            mt.tutor_name,

            -- Session Count
            (
                SELECT COUNT(*) 
                FROM master_sessions ms 
                WHERE ms.batch_id = mb.id
            ) AS session_count,

            -- Student Count
            (
                SELECT COUNT(*) 
                FROM master_students mst
                WHERE mst.batch_id = mb.id
                AND mst.is_active = 1
            ) AS student_count

        FROM master_batches mb
        INNER JOIN master_tutors mt ON mb.tutor_id = mt.id
        WHERE mb.tutor_id = ?
    `;

    const params = [tutorId];

    if (branchId) {
        sql += ` AND mb.branch_id = ?`;
        params.push(branchId);
    }

    // 🔹 Level Filter
    if (filters.level) {
        sql += ` AND mb.level = ?`;
        params.push(filters.level);
    }

    // 🔹 Active Filter
    if (filters.is_active !== undefined) {
        sql += ` AND mb.is_active = ?`;
        params.push(filters.is_active);
    }

    // 🔹 Date Filters (based on batch start_date)
    if (filters.from_date) {
        sql += ` AND mb.start_date >= ?`;
        params.push(filters.from_date);
    }

    if (filters.to_date) {
        sql += ` AND mb.start_date <= ?`;
        params.push(filters.to_date);
    }

    sql += ` ORDER BY mb.created_at DESC`;

    const [rows] = await db.execute(sql, params);
    return rows;
};

export const getTutorBatchById = async (tutorId, branchId, batch_id) => {

    let batchSql = `
        SELECT 
            mb.*,
            mt.tutor_name,

            (
                SELECT COUNT(*) 
                FROM master_students mst
                WHERE mst.batch_id = mb.id
                AND mst.is_active = 1
            ) AS student_count

        FROM master_batches mb
        INNER JOIN master_tutors mt ON mb.tutor_id = mt.id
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

    // 🔹 Get Sessions WITH Video Details
    const [sessions] = await db.execute(
        `
        SELECT 
            ms.id,
            ms.session_date,
            ms.mode,
            ms.is_active,
            ms.video_id,
            ms.created_at,

            -- Video Details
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

    // 🔹 Add video_available flag
    const formattedSessions = sessions.map(session => ({
        id: session.id,
        session_date: session.session_date,
        mode: session.mode,
        is_active: session.is_active,
        created_at: session.created_at,

        video_available: session.video_id ? true : false,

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
        ...batchRows[0],
        sessions: formattedSessions
    };
};

// ------------------------------------------------
// Returns all batches along with their students
export const getTutorBatchesWithStudents = async (tutorId, branchId) => {
    // first get batch list
    const batches = await getTutorBatches(tutorId, branchId, {});

    if (!batches || batches.length === 0) return [];

    // for each batch fetch students
    const batchIds = batches.map(b => b.id);

    const [rows] = await db.execute(
        `
        SELECT 
            ms.*,
            mb.id AS batch_id,
            mb.batch_name,
            mb.level
        FROM master_students ms
        INNER JOIN master_batches mb ON ms.batch_id = mb.id
        WHERE mb.tutor_id = ?
          AND ms.is_active = 1
          AND mb.is_active = 1
          AND mb.id IN (${batchIds.map(() => "?").join(",")})
        ORDER BY mb.id, ms.created_at DESC
        `,
        [tutorId, ...batchIds]
    );

    // group students by batch_id
    const studentsByBatch = {};
    rows.forEach(s => {
        if (!studentsByBatch[s.batch_id]) studentsByBatch[s.batch_id] = [];
        studentsByBatch[s.batch_id].push(s);
    });

    // attach students array to each batch
    return batches.map(b => ({
        ...b,
        students: studentsByBatch[b.id] || []
    }));
};