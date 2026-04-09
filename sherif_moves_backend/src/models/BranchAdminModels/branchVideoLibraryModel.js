import db from "../../config/db.js";

// CREATE VIDEO
export const createVideo = async (data) => {
    const sql = `
    INSERT INTO master_video_library 
    (video_title, video_url, thumbnail_url, description, duration, branch_id, is_active, created_by)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `;

    const [result] = await db.execute(sql, [
        data.video_title,
        data.video_url,
        data.thumbnail_url,
        data.description,
        data.duration,
        data.branch_id,
        data.created_by
    ]);

    return result.insertId;
};

// GET ALL VIDEOS BY BRANCH
export const getAllVideosByBranch = async (branchId) => {
    //   const sql = `
    //     SELECT v.*, b.branch_name 
    //     FROM master_video_upload v
    //     LEFT JOIN master_branches b ON v.branch_id = b.branch_id
    //     WHERE v.branch_id = ? AND v.is_active = 1
    //     ORDER BY v.id DESC
    //   `;
    //   const [rows] = await db.execute(sql, [branchId]);
    const [rows] = await db.execute(`
    SELECT * FROM master_upload_videos
    WHERE is_active = 1
    ORDER BY id DESC
  `);
    return rows;
};

// GET VIDEO BY ID (Branch verified)
export const getVideoById = async (id, branchId) => {
    //     const sql = `
    //     SELECT v.*, b.branch_name 
    //     FROM master_video_library v
    //     LEFT JOIN master_branches b ON v.branch_id = b.branch_id
    //     WHERE v.id = ? AND v.branch_id = ? AND v.is_active = 1
    //   `;
    //     const [rows] = await db.execute(sql, [id, branchId]);
    //     return rows[0];
    const [rows] = await db.execute(
        `SELECT * FROM master_upload_videos WHERE id = ? AND is_active = 1`,
        [id]
    );
    return rows[0];
};

// UPDATE VIDEO
export const updateVideo = async (id, data, branchId) => {
    const sql = `
    UPDATE master_video_library 
    SET video_title=?, video_url=?, thumbnail_url=?, description=?, duration=?, updated_by=?
    WHERE id = ? AND branch_id = ? AND is_active = 1
  `;
    const [result] = await db.execute(sql, [
        data.video_title,
        data.video_url,
        data.thumbnail_url,
        data.description,
        data.duration,
        data.updated_by,
        id,
        branchId
    ]);
    return result;
};

// DELETE VIDEO (Soft delete)
export const deleteVideo = async (id, branchId, userId) => {
    const [result] = await db.execute(
        `UPDATE master_video_library SET is_active = 0, updated_by = ? WHERE id = ? AND branch_id = ?`,
        [userId, id, branchId]
    );
    return result;
};
