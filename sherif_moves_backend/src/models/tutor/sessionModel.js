import db from "../../config/db.js";
 
const shapeSession = (session) => {
    const {
        recording_url,
        video_id,
        video_title,
        video_url,
        thumbnail_url,
        video_description,
        video_duration,
        ...base
    } = session;
 
    if (session.mode === 'online') {
        base.recording_url = recording_url || null;
    }
 
    if (session.mode === 'pre_record') {
        base.video = video_id ? {
            id:          video_id,
            title:       video_title       || null,
            url:         video_url         || null,
            thumbnail:   thumbnail_url     || null,
            description: video_description || null,
            duration:    video_duration    || null,
        } : null;
    }
 
    return base;
};
 
export const getTutorSessions = async (tutorId, branchId = null, filters = {}) => {
 
    const { from_date, to_date, type, batch_id } = filters;
 
    let sql = `
        SELECT
            ms.id,
            ms.session_date,
            ms.start_time,
            ms.end_time,
            ms.mode,
            ms.status,
            ms.is_active,
            ms.recording_url,
            ms.video_id,
 
            mb.id AS batch_id,
            mb.batch_name,
 
            muv.video_title,
            muv.video_url,
            muv.thumbnail_url,
            muv.description AS video_description,
            muv.duration AS video_duration
 
        FROM master_sessions ms
        INNER JOIN master_batches mb ON ms.batch_id = mb.id
        LEFT  JOIN master_upload_videos muv
            ON ms.video_id = muv.id
            AND muv.is_active = 1
        WHERE mb.tutor_id = ?
    `;
 
    const params = [tutorId];
 
    if (branchId) {
        sql += ` AND mb.branch_id = ?`;
        params.push(branchId);
    }
 
    if (batch_id) {
        sql += ` AND mb.id = ?`;
        params.push(batch_id);
    }
 
    if (type) {
        sql += ` AND ms.mode = ?`;
        params.push(type);
    }
 
    if (from_date && to_date) {
        sql += ` AND ms.session_date BETWEEN ? AND ?`;
        params.push(from_date, to_date);
    } else if (from_date) {
        sql += ` AND ms.session_date = ?`;
        params.push(from_date);
    } else if (to_date) {
        sql += ` AND ms.session_date = ?`;
        params.push(to_date);
    }
 
    sql += ` ORDER BY ms.session_date DESC, ms.start_time DESC`;
 
    const [rows] = await db.execute(sql, params);
 
    return {
        total_count: rows.length,
        sessions:    rows.map(shapeSession),
    };
};
 
export const getTutorSessionById = async (tutorId, branchId, batch_id, session_id) => {
 
    let sql = `
        SELECT
            ms.*,
            mb.batch_name,
            mb.level,
            mt.tutor_name,
 
            (
                SELECT COUNT(*)
                FROM master_students mst
                WHERE mst.batch_id = mb.id
                  AND mst.is_active = 1
            ) AS student_count,
 
            muv.id AS video_id,
            muv.video_title,
            muv.video_url,
            muv.thumbnail_url,
            muv.description AS video_description,
            muv.duration AS video_duration
 
        FROM master_sessions ms
        INNER JOIN master_batches mb ON ms.batch_id  = mb.id
        INNER JOIN master_tutors mt ON mb.tutor_id  = mt.id
        LEFT  JOIN master_upload_videos muv
            ON ms.video_id = muv.id
            AND muv.is_active = 1
        WHERE ms.id = ?
          AND mb.id = ?
          AND mb.tutor_id = ?
    `;
 
    const params = [session_id, batch_id, tutorId];
 
    if (branchId) {
        sql += ` AND mb.branch_id = ?`;
        params.push(branchId);
    }
 
    const [rows] = await db.execute(sql, params);
    if (!rows.length) return null;
 
    return shapeSession(rows[0]);
};