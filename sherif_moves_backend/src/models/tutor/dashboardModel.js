import moment from "moment";
import db from "../../config/db.js";

export const getTutorDashboard = async (tutorId, branchId = null) => {

    // 1️⃣ Get Tutor Basic Details
    let tutorSql = `
        SELECT id, tutor_name, email, contact_number, is_active
        FROM master_tutors
        WHERE id = ?
          AND is_active = 1
    `;

    const tutorParams = [tutorId];

    if (branchId) {
        tutorSql += ` AND branch_id = ?`;
        tutorParams.push(branchId);
    }

    const [tutorRows] = await db.execute(tutorSql, tutorParams);
    if (!tutorRows.length) return null;

    const tutor = tutorRows[0];

    // 2️⃣ Assigned Batch Count
    const [batchCountRows] = await db.execute(`
        SELECT COUNT(*) AS assigned_batch_count
        FROM master_batches
        WHERE tutor_id = ?
          AND is_active = 1
    `, [tutorId]);

    const assignedBatchCount = batchCountRows[0].assigned_batch_count;

    // 3️⃣ Total Student Count
    const [studentCountRows] = await db.execute(`
        SELECT COUNT(*) AS total_student_count
        FROM master_students ms
        INNER JOIN master_batches mb ON ms.batch_id = mb.id
        WHERE mb.tutor_id = ?
          AND ms.is_active = 1
          AND mb.is_active = 1
    `, [tutorId]);

    const totalStudentCount = studentCountRows[0].total_student_count;

    // 4️⃣ Active Session Count (Today + Future)
    const today = moment().format("YYYY-MM-DD");

    const [sessionCountRows] = await db.execute(`
        SELECT COUNT(*) AS active_session_count
        FROM master_sessions ms
        INNER JOIN master_batches mb ON ms.batch_id = mb.id
        WHERE mb.tutor_id = ?
          AND ms.session_date >= ?
          AND ms.is_active = 1
          AND mb.is_active = 1
    `, [tutorId, today]);

    const activeSessionCount = sessionCountRows[0].active_session_count;

    // 5️⃣ Assigned Session List with video details
    const [sessionRows] = await db.execute(`
        SELECT 
            ms.id,
            ms.batch_id,
            ms.session_date,
            ms.start_time,
            ms.end_time,
            ms.mode,
            ms.status,
            ms.recording_url,
            ms.video_id,

            mb.batch_name,

            muv.video_title,
            muv.video_url,
            muv.thumbnail_url,
            muv.description AS video_description,
            muv.duration    AS video_duration

        FROM master_sessions ms
        INNER JOIN master_batches mb ON ms.batch_id = mb.id
        LEFT  JOIN master_upload_videos muv
            ON ms.video_id = muv.id
            AND muv.is_active = 1
        WHERE mb.tutor_id = ?
          AND ms.is_active = 1
          AND mb.is_active = 1
        ORDER BY ms.session_date ASC, ms.start_time ASC
    `, [tutorId]);

    const sessions = sessionRows.map(session => {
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
    });

    return {
        tutor,
        assigned_batch_count: assignedBatchCount,
        total_student_count:  totalStudentCount,
        active_session_count: activeSessionCount,
        sessions,
    };
};