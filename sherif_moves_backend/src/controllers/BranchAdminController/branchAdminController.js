import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as BranchAdminModel from "../../models/BranchAdminModels/branchAdminModel.js";

/**
 * LOGIN BRANCH ADMIN
 */
export const branchAdminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await BranchAdminModel.getActiveAdminByEmail(email);

    if (!admin) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: admin.id,
        role_id: 4, // Branch Admin role ID
        branch_id: admin.branch_id
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: admin.id,
        name: admin.full_name,
        role_id: 4,
        branch_id: admin.branch_id
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/**
 * GET BRANCH ADMIN PROFILE - BRANCH ADMIN ONLY
 */
export const getBranchAdminProfile = async (req, res) => {
  try {
    const adminId = req.user.id;
    const branchId = req.user.branch_id;

    const admin = await BranchAdminModel.getBranchAdminById(adminId);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Branch Admin profile not found",
      });
    }

    // Verify the admin belongs to their own branch
    if (admin.branch_id !== branchId) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You can only view your own profile",
      });
    }

    res.status(200).json({
      success: true,
      data: admin,
    });
  } catch (error) {
    console.error("Error fetching branch admin profile:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

/**
 * GET BRANCH ADMINS IN BRANCH - BRANCH ADMIN ONLY
 */
export const getBranchAdminsInBranch = async (req, res) => {
  try {
    const branchId = req.user.branch_id;

    const admins = await BranchAdminModel.getBranchAdminsByBranchId(branchId);

    if (admins.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No branch admins found in your branch",
      });
    }

    res.status(200).json({
      success: true,
      count: admins.length,
      data: admins,
    });
  } catch (error) {
    console.error("Error fetching branch admins:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};