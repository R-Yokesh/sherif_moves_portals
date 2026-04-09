import db from "../../config/db.js";
import moment from "moment";
 
/**
 * 🔹 Get Student Monthly Schedule
 */
export const getStudentMonthlySchedule = async (studentId, month, year) => {
 
    const startDate = moment({
        year:  Number(year),
        month: Number(month) - 1,
        day:   1
    }).startOf("month").format("YYYY-MM-DD");
 
    const endDate = moment(startDate).endOf("month").format("YYYY-MM-DD");
 
    const [rows] = await db.execute(`
        SELECT
            s.id AS session_id,
            s.session_date,
            s.start_time,
            s.end_time,
            s.mode,
            s.status,
            s.is_active,
            s.recording_url,
            s.video_id,
 
            mb.id AS batch_id,
            mb.batch_name,
            mb.level,
 
            mt.id AS tutor_id,
            mt.tutor_name,
            mt.email AS tutor_email,
            mt.contact_number AS tutor_mobile,
 
            muv.video_title,
            muv.video_url,
            muv.thumbnail_url,
            muv.description AS video_description,
            muv.duration    AS video_duration
 
        FROM master_sessions s
        INNER JOIN master_batches  mb  ON s.batch_id  = mb.id
        INNER JOIN master_students ms  ON mb.id       = ms.batch_id
        INNER JOIN master_tutors   mt  ON mb.tutor_id = mt.id
        LEFT  JOIN master_upload_videos muv
            ON s.video_id = muv.id
            AND muv.is_active = 1
 
        WHERE ms.id = ?
          AND ms.is_active = 1
          AND mb.is_active = 1
          AND s.session_date BETWEEN ? AND ?
        ORDER BY s.session_date ASC, s.start_time ASC
    `, [studentId, startDate, endDate]);
 
    return rows.map(session => {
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
};
 