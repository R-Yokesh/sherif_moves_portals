import db from "../../config/db.js";

// ============================
// UPDATE PROFILE (users table)
// ============================
export const updateProfile = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !user.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { name, email } = req.body;
    const profileImage = req.file ? req.file.filename : null;

    const updateFields = [];
    const values = [];

    if (name) {
      updateFields.push("full_name = ?");
      values.push(name);
    }

    if (email) {
      updateFields.push("email = ?");
      values.push(email);
    }

    if (profileImage) {
      updateFields.push("profile_image = ?");
      values.push(profileImage);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Nothing to update",
      });
    }

    values.push(user.id);

    const sql = `UPDATE users SET ${updateFields.join(
      ", "
    )} WHERE id = ?`;

    await db.execute(sql, values);

    return res.json({
      success: true,
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};

// ============================
// GET PROFILE (users table)
// ============================
export const getProfile = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !user.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const [rows] = await db.execute(
      `SELECT id, full_name AS name, email, profile_image 
       FROM users 
       WHERE id = ? AND is_active = 1`,
      [user.id]
    );

    return res.json({
      success: true,
      data: rows[0] || null,
    });
  } catch (error) {
    console.error("Get Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};

export default { updateProfile, getProfile };