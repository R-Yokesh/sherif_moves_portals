import db from "../../config/db.js";

export const getAdminStats = async () => {
  const sql = `
    SELECT 
      (SELECT COUNT(*) FROM master_batches WHERE is_active = 1) as total_batches,
      (SELECT COUNT(*) FROM master_students WHERE is_active = 1) as total_students,
      (SELECT COUNT(*) FROM master_tutors WHERE is_active = 1) as total_tutors,
      (SELECT IFNULL(SUM(price), 0) FROM payment_logs WHERE payment_status = 'paid') as total_revenue
  `;
  
  const [rows] = await db.execute(sql);
  return rows[0];
};

export const getUpcomingSessionsModel = async () => {
  const query = `
    SELECT 
      ms.id AS session_id,
      mb.id AS batch_id,
      mb.batch_name,
      mb.level,
      mb.mode AS batch_mode,
      ms.session_date,
      ms.day_of_week,
      ms.start_time,
      ms.end_time,
      ms.tutor_id,
      mt.tutor_name AS tutor_name,
      ms.status
    FROM master_sessions ms
    INNER JOIN master_batches mb 
        ON ms.batch_id = mb.id
    LEFT JOIN master_tutors mt
        ON ms.tutor_id = mt.id
    WHERE 
        ms.session_date >= CURDATE()
        AND ms.is_active = 1
        AND mb.is_active = 1
    ORDER BY ms.session_date ASC, ms.start_time ASC
  `;

  const [rows] = await db.execute(query);
  return rows;
};