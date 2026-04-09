import db from "../../config/db.js";
 
const OFFSET_MS   = 5.5 * 60 * 60 * 1000;
const getDateOnly = (date) => new Date(new Date(date).getTime() + OFFSET_MS).toISOString().split('T')[0];
const todayIST    = () => getDateOnly(new Date());
 
/**
 * 🔹 Get Student Dashboard
 */
export const getStudentDashboard = async (studentId) => {
 
    const [batchRows] = await db.execute(`
        SELECT
            mb.id,
            mb.batch_name,
            mb.level,
            mb.start_date,
            mb.end_date,
            mt.id          AS tutor_id,
            mt.tutor_name,
            mt.email       AS tutor_email,
            mt.contact_number AS tutor_mobile
        FROM master_students ms
        INNER JOIN master_batches mb ON ms.batch_id = mb.id
        INNER JOIN master_tutors  mt ON mb.tutor_id = mt.id
        WHERE ms.id = ?
          AND ms.is_active = 1
          AND mb.is_active = 1
        LIMIT 1
    `, [studentId]);
 
    if (!batchRows.length) return null;
 
    const batch = batchRows[0];
 
    // ── Join upload_videos here so dashboard already has video info ──
    const [sessions] = await db.execute(`
        SELECT
            s.id,
            s.session_date,
            s.mode,
            s.status,
            s.is_active,
            s.start_time,
            s.end_time,
            s.recording_url,
            s.video_id,
 
            muv.video_title,
            muv.video_url,
            muv.thumbnail_url,
            muv.description  AS video_description,
            muv.duration     AS video_duration
 
        FROM master_sessions s
        LEFT JOIN master_upload_videos muv
            ON s.video_id = muv.id
            AND muv.is_active = 1
        WHERE s.batch_id = ?
        ORDER BY s.session_date ASC
    `, [batch.id]);
 
    const today = todayIST();
 
    const formattedSessions = sessions.map(session => {
        const sessionDate = getDateOnly(session.session_date);
        const isPastDate  = sessionDate < today;
        const isEnded     = session.status === 'ended';
        const isCompleted = isPastDate && isEnded ? 1 : 0;
 
        const base = {
            id:           session.id,
            session_date: sessionDate,
            mode:         session.mode,
            status:       session.status,
            is_active:    session.is_active,
            start_time:   session.start_time,
            end_time:     session.end_time,
            is_completed: isCompleted,
        };
 
        // online → recording_url (only when completed)
        if (session.mode === 'online') {
            base.recording_url = isCompleted ? (session.recording_url || null) : null;
        }
 
        // pre_record → full video object (available regardless of completed state)
        if (session.mode === 'pre_record') {
            base.video = session.video_id ? {
                id:          session.video_id,
                title:       session.video_title       || null,
                url:         session.video_url         || null,
                thumbnail:   session.thumbnail_url     || null,
                description: session.video_description || null,
                duration:    session.video_duration    || null,
            } : null;
        }
 
        return base;
    });
 
    const completedCount = formattedSessions.filter(s => s.is_completed === 1).length;
 
    return {
        batch: {
            ...batch,
            start_date: getDateOnly(batch.start_date),
            end_date:   getDateOnly(batch.end_date),
        },
        total_sessions:     formattedSessions.length,
        completed_sessions: completedCount,
        upcoming_sessions:  formattedSessions.length - completedCount,
        sessions:           formattedSessions,
    };
};
 
/**
 * 🔹 Get Particular Session Detail
 */
export const getStudentSessionById = async (studentId, session_id) => {
 
    const [rows] = await db.execute(`
        SELECT
            s.*,
            mb.batch_name,
            mb.level,
            mt.id             AS tutor_id,
            mt.tutor_name,
            mt.email          AS tutor_email,
            mt.contact_number AS tutor_mobile,
 
            muv.id            AS video_id,
            muv.video_title,
            muv.video_url,
            muv.thumbnail_url,
            muv.description   AS video_description,
            muv.duration      AS video_duration
 
        FROM master_sessions s
        INNER JOIN master_batches   mb  ON s.batch_id  = mb.id
        INNER JOIN master_students  ms  ON mb.id       = ms.batch_id
        INNER JOIN master_tutors    mt  ON mb.tutor_id = mt.id
        LEFT  JOIN master_upload_videos muv
            ON s.video_id = muv.id
            AND muv.is_active = 1
        WHERE s.id  = ?
          AND ms.id = ?
          AND ms.is_active = 1
    `, [session_id, studentId]);
 
    if (!rows.length) return null;
 
    const session = rows[0];
 
    const today       = todayIST();
    const sessionDate = getDateOnly(session.session_date);
    const isPastDate  = sessionDate < today;
    const isEnded     = session.status === 'ended';
    const isCompleted = isPastDate && isEnded ? 1 : 0;
 
    // ── Strip raw video columns from s.* spread ──────────────────
    const {
        recording_url,
        video_id,
        video_title,
        video_url,
        thumbnail_url,
        video_description,
        video_duration,
        ...rest
    } = session;
 
    const result = {
        ...rest,
        session_date: sessionDate,
        is_completed: isCompleted,
    };
 
    // online → recording_url (only when completed)
    if (session.mode === 'online') {
        result.recording_url = isCompleted ? (recording_url || null) : null;
    }
 
    // pre_record → full video object
    if (session.mode === 'pre_record') {
        result.video = video_id ? {
            id:          video_id,
            title:       video_title       || null,
            url:         video_url         || null,
            thumbnail:   thumbnail_url     || null,
            description: video_description || null,
            duration:    video_duration    || null,
        } : null;
    }
 
    return result;
};