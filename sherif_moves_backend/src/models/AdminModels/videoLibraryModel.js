import db from "../../config/db.js";

// CREATE
export const createVideo = async (data) => {
  const sql = `
    INSERT INTO master_upload_videos
    (video_title, video_url, thumbnail_url, description, duration, is_active, created_by)
    VALUES (?, ?, ?, ?, ?, 1, ?)
  `;

  const [result] = await db.execute(sql, [
    data.video_title,
    data.video_url,
    data.thumbnail_url,
    data.description,
    data.duration,
    data.created_by,
  ]);

  return result.insertId;
};

// GET ALL
export const getAllVideos = async () => {
  const [rows] = await db.execute(`
    SELECT * FROM master_upload_videos
    WHERE is_active = 1
    ORDER BY id DESC
  `);
  return rows;
};

// GET BY ID (only active)
export const getVideoById = async (id) => {
  const [rows] = await db.execute(
    `SELECT * FROM master_upload_videos WHERE id = ? AND is_active = 1`,
    [id]
  );
  return rows[0];
};

// UPDATE
export const updateVideo = async (id, data) => {
  const sql = `
    UPDATE master_upload_videos
    SET
      video_title = ?,
      video_url = ?,
      thumbnail_url = ?,
      description = ?,
      duration = ?,
      updated_by = ?
    WHERE id = ? AND is_active = 1
  `;

  const [result] = await db.execute(sql, [
    data.video_title,
    data.video_url,
    data.thumbnail_url,
    data.description,
    data.duration,
    data.updated_by,
    id,
  ]);

  return result;
};

// DELETE (Soft delete)
export const deleteVideo = async (id, userId) => {
  const [result] = await db.execute(
    `
    UPDATE master_upload_videos
    SET is_active = 0, updated_by = ?
    WHERE id = ?
  `,
    [userId, id]
  );
  return result;
};