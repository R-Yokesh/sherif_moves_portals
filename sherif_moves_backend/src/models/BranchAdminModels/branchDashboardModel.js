import db from "../../config/db.js";

/**
 * GET BRANCH ADMIN DASHBOARD STATS
 */
export const getBranchStats = async (branchId) => {
  const sql = `
    SELECT 
      (SELECT COUNT(*) FROM master_batches WHERE branch_id = ? AND is_active = 1) as total_batches,
      (SELECT COUNT(*) FROM master_students WHERE branch_id = ? AND is_active = 1) as total_students,
      (SELECT COUNT(*) FROM master_tutors WHERE branch_id = ? AND is_active = 1) as total_tutors,
      (SELECT IFNULL(SUM(price), 0) FROM payment_logs 
        WHERE payment_status = 'paid' 
        AND student_id IN (
          SELECT s.id FROM master_students s WHERE s.branch_id = ?
        )
      ) as total_revenue,
      (SELECT COUNT(*) FROM branch_admin_master WHERE branch_id = ? AND is_active = 1) as total_branch_admins,
      (SELECT COUNT(*) FROM master_sessions WHERE branch_id = ? AND is_active = 1) as total_sessions
  `;

  const [rows] = await db.execute(sql, [
    branchId,
    branchId,
    branchId,
    branchId,
    branchId,
    branchId,
  ]);

  return rows[0];
};


/**
 * GET UPCOMING SESSIONS FOR BRANCH
 */
export const getBranchUpcomingSessions = async (branchId) => {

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
      mt.tutor_name,
      ms.status
    FROM master_sessions ms
    INNER JOIN master_batches mb 
        ON ms.batch_id = mb.id
    LEFT JOIN master_tutors mt
        ON ms.tutor_id = mt.id
    WHERE 
        ms.branch_id = ?
        AND ms.session_date >= CURDATE()
        AND ms.is_active = 1
        AND mb.is_active = 1
    ORDER BY ms.session_date ASC, ms.start_time ASC
    LIMIT 10
  `;

  const [rows] = await db.execute(query, [branchId]);
  return rows;
};