import bcrypt from "bcryptjs";
import * as BranchAdminModel from "../../models/BranchAdminModels/branchAdminModel.js";
import { getActiveBranchById } from "../../models/BranchAdminModels/branchModel.js";

/**
 * CREATE BRANCH ADMIN - ADMIN ONLY
 */
export const createBranchAdmin = async (req, res) => {
  try {
    const { full_name, email, password, branch_id } = req.body;

    if (!full_name || !email || !password || !branch_id) {
      return res.status(400).json({
        success: false,
        message: "Name, Email, Password, and Branch are mandatory"
      });
    }

    const branch = await getActiveBranchById(branch_id);
    if (!branch) {
      return res.status(400).json({ success: false, message: "Invalid branch" });
    }

    const existing = await BranchAdminModel.findByEmail(email);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await BranchAdminModel.createBranchAdmin({
      full_name,
      email,
      password: hashedPassword,
      branch_id
    });

    res.status(201).json({
      success: true,
      message: "Branch Admin created successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/**
 * GET ALL BRANCH ADMINS - ADMIN ONLY
 */
export const getAllBranchAdmins = async (req, res) => {
  try {
    const { role_id, branch_id } = req.user;

    const admins = await BranchAdminModel.getAllBranchAdmins(
      role_id,
      branch_id
    );

    return res.status(200).json({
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
