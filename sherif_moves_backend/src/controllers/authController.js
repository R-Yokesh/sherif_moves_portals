import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import db from "../config/db.js";
import response from "../helper/Response.js";

// Import Models
import User from "../models/AdminModels/userModel.js"; // Role 1
import * as StudentModel from "../models/AdminModels/studentModel.js"; // Role 3
import * as BranchAdminModel from "../models/BranchAdminModels/branchAdminModel.js"; // Role 4
import * as TutorModel from "../models/AdminModels/tutorModel.js";
import { sendOTPviaMSG91 } from "../utils/Msg91.js";
import { sendEmailOTP } from "../config/emailConfig.js";
import { findUserByEmailOrMobile } from "../utils/findUserByEmailOrMobile.js";
import logger from "../utils/logger.js";

/**
 * 1. UNIFIED LOGIN
 * Roles: 1=Admin, 2=Tutor, 3=Student, 4=Branch Admin
 */
export const login = async (req, res) => {
  try {
    const { email, password, role_id } = req.body;

    if (!email || !password || !role_id) {
      return res
        .status(400)
        .json({ message: "Email, password & role_id are required" });
    }

    const rid = Number(role_id);
    let user = null;
    let userType = "";

    // FETCH USER BASED ON ROLE
    switch (rid) {
      case 1: // ADMIN
        const adminData = await User.findByEmail(email);
        user = Array.isArray(adminData) ? adminData[0] : adminData;
        userType = "Admin";
        // Ensure role_id exists for the check below
        if (user && !user.role_id) user.role_id = 1;
        break;

      case 2: // TUTOR
        const tutorData = await TutorModel.findByEmail(email);
        user = Array.isArray(tutorData) ? tutorData[0] : tutorData;
        userType = "Tutor";
        if (user && !user.role_id) user.role_id = 2;
        break;

      case 3: // STUDENT (master_students table)
        const studentData = await StudentModel.findByEmail(email);
        user = Array.isArray(studentData) ? studentData[0] : studentData;
        userType = "Student";
        // Manually inject role_id 3 because master_students table doesn't have this column
        if (user && !user.role_id) user.role_id = 3;
        break;

      case 4: // BRANCH ADMIN
        const branchAdminData = await BranchAdminModel.findByEmail(email);
        user = Array.isArray(branchAdminData)
          ? branchAdminData[0]
          : branchAdminData;
        userType = "Branch Admin";
        if (user && !user.role_id) user.role_id = 4;
        break;

      default:
        return res.status(400).json({ message: "Invalid role_id" });
    }

    // VALIDATION
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.is_active === 0) {
      return res.status(403).json({ message: "Account is inactive" });
    }

    // ROLE ID SECURITY CHECK
    // Now user.role_id will be '3' for students, so this check will pass
    if (Number(user.role_id) !== rid) {
      return res
        .status(401)
        .json({ message: "Role mismatch for this account" });
    }

    // PASSWORD VERIFICATION
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // TOKEN GENERATION
    const token = jwt.sign(
      {
        id: user.id,
        role_id: rid,
        branch_id: user.branch_id || null,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    return res.json({
      success: true,
      message: `${userType} login successful`,
      token,
      user: {
        id: user.id,
        email: user.email,
        role_id: rid,
        branch_id: user.branch_id || null,
        branch_name: rid === 4 ? user.branch_name : null,
      },
    });
  } catch (err) {
    console.error("Login Error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * 2. CREATE ADMIN (Super Admin creating another Admin)
 */
export const createAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const role_id = 1;

    if (!email || !password) {
      return res.status(400).json({ message: "Email & password required" });
    }

    const existing = await User.findByEmail(email);
    if (existing) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Assuming your User model has a create method
    const [result] = await db.execute(
      `INSERT INTO users (email, password, role_id, is_active) VALUES (?, ?, ?, 1)`,
      [email, hashedPassword, role_id],
    );

    res.status(201).json({
      message: "Admin created successfully",
      user: { id: result.insertId, email, role_id },
    });
  } catch (err) {
    console.error("Create Admin Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const sendOTP = async (req, res) => {
  try {
    const { email, mobile_no } = req.body;

    if (!email && !mobile_no) {
      logger.warn("OTP REQUEST FAILED → No email or mobile provided");
      return res.status(400).json({
        success: false,
        message: "Email or Mobile Number is required",
      });
    }

    const user = await findUserByEmailOrMobile(db, { email, mobile_no });

    if (!user) {
      logger.warn(
        `OTP REQUEST FAILED → User not found → ${email || mobile_no}`,
      );
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const { userId, userType } = user;

    const expiryTime = new Date(Date.now() + 10 * 60 * 1000);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const table = userType === "student" ? "master_students" : "master_tutors";

    // ================= EMAIL OTP =================
    if (email) {
      try {
        logger.info(`EMAIL OTP ATTEMPT → ${email}`);

        await db.execute(
          `UPDATE ${table}
           SET email_otp = ?, email_otp_expiry = ?
           WHERE id = ?`,
          [otp, expiryTime, userId],
        );

        await sendEmailOTP({ email, otp });

        logger.info(`EMAIL OTP SUCCESS → ${email}`);

        return res.json({
          success: true,
          message: "Email OTP sent successfully",
        });
      } catch (err) {
        logger.error(`EMAIL OTP FAILED → ${email} → ${err.message}`);

        return res.status(500).json({
          success: false,
          message: "Failed to send Email OTP",
        });
      }
    }

    // ================= MOBILE OTP =================
    if (mobile_no) {
      try {
        logger.info(`MOBILE OTP ATTEMPT → ${mobile_no}`);

        await db.execute(
          `UPDATE ${table}
           SET mobile_otp = ?, mobile_otp_expiry = ?
           WHERE id = ?`,
          [otp, expiryTime, userId],
        );

        await sendOTPviaMSG91(mobile_no, otp);

        logger.info(`MOBILE OTP SUCCESS → ${mobile_no}`);

        return res.json({
          success: true,
          message: "Mobile OTP sent successfully",
        });
      } catch (err) {
        logger.error(`MOBILE OTP FAILED → ${mobile_no} → ${err.message}`);

        return res.status(500).json({
          success: false,
          message: "Failed to send Mobile OTP",
        });
      }
    }
  } catch (error) {
    logger.error(`OTP SYSTEM ERROR → ${error.message}`);

    return res.status(500).json({
      success: false,
      message: "Failed to send OTP",
    });
  }
};

export const verifyOTP = async (req, res) => {
  try {
    const { email, email_otp, mobile_no, mobile_otp } = req.body;

    if (!email && !mobile_no) {
      logger.warn("VERIFY FAILED → No email or mobile provided");
      return res.status(400).json({
        success: false,
        message: "Email or Mobile number is required",
      });
    }

    const user = await findUserByEmailOrMobile(db, { email, mobile_no });

    if (!user) {
      logger.warn(`VERIFY FAILED → User not found → ${email || mobile_no}`);
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const { userId, userType } = user;
    const table = userType === "student" ? "master_students" : "master_tutors";

    const now = new Date();

    // ================= EMAIL VERIFY =================
    if (email && email_otp) {
      logger.info(`EMAIL VERIFY ATTEMPT → ${email}`);

      const [rows] = await db.execute(
        `SELECT email_otp, email_otp_expiry 
         FROM ${table} WHERE id = ?`,
        [userId],
      );

      if (!rows.length) {
        logger.error(`EMAIL VERIFY FAILED → No DB record → ${email}`);
        return res.status(400).json({
          success: false,
          message: "OTP record not found",
        });
      }

      const userData = rows[0];

      if (
        !userData.email_otp ||
        String(userData.email_otp) !== String(email_otp)
      ) {
        logger.warn(`EMAIL VERIFY FAILED → Invalid OTP → ${email}`);
        return res.status(400).json({
          success: false,
          message: "Invalid Email OTP",
        });
      }

      if (new Date(userData.email_otp_expiry) < now) {
        logger.warn(`EMAIL VERIFY FAILED → OTP Expired → ${email}`);
        return res.status(400).json({
          success: false,
          message: "Email OTP expired",
        });
      }

      await db.execute(
        `UPDATE ${table}
         SET email_otp = NULL,
             email_otp_expiry = NULL
         WHERE id = ?`,
        [userId],
      );

      await db.execute(
        `INSERT INTO otp_verifications 
         (user_id, user_type, email_verified, email_verified_at)
         VALUES (?, ?, 1, NOW())
         ON DUPLICATE KEY UPDATE
         email_verified = 1,
         email_verified_at = NOW()`,
        [userId, userType],
      );

      logger.info(`EMAIL VERIFY SUCCESS → ${email}`);

      return res.json({
        success: true,
        message: "Email verified successfully",
      });
    }

    // ================= MOBILE VERIFY =================
    if (mobile_no && mobile_otp) {
      logger.info(`MOBILE VERIFY ATTEMPT → ${mobile_no}`);

      const [rows] = await db.execute(
        `SELECT mobile_otp, mobile_otp_expiry 
         FROM ${table} WHERE id = ?`,
        [userId],
      );

      if (!rows.length) {
        logger.error(`MOBILE VERIFY FAILED → No DB record → ${mobile_no}`);
        return res.status(400).json({
          success: false,
          message: "OTP record not found",
        });
      }

      const userData = rows[0];

      if (
        !userData.mobile_otp ||
        String(userData.mobile_otp) !== String(mobile_otp)
      ) {
        logger.warn(`MOBILE VERIFY FAILED → Invalid OTP → ${mobile_no}`);
        return res.status(400).json({
          success: false,
          message: "Invalid Mobile OTP",
        });
      }

      if (new Date(userData.mobile_otp_expiry) < now) {
        logger.warn(`MOBILE VERIFY FAILED → OTP Expired → ${mobile_no}`);
        return res.status(400).json({
          success: false,
          message: "Mobile OTP expired",
        });
      }

      await db.execute(
        `UPDATE ${table}
         SET mobile_otp = NULL,
             mobile_otp_expiry = NULL
         WHERE id = ?`,
        [userId],
      );

      await db.execute(
        `INSERT INTO otp_verifications 
         (user_id, user_type, mobile_verified, mobile_verified_at)
         VALUES (?, ?, 1, NOW())
         ON DUPLICATE KEY UPDATE
         mobile_verified = 1,
         mobile_verified_at = NOW()`,
        [userId, userType],
      );

      logger.info(`MOBILE VERIFY SUCCESS → ${mobile_no}`);

      return res.json({
        success: true,
        message: "Mobile verified successfully",
      });
    }

    logger.warn("VERIFY FAILED → Invalid request body");

    return res.status(400).json({
      success: false,
      message: "Invalid request body",
    });
  } catch (error) {
    logger.error(`VERIFY SYSTEM ERROR → ${error.message}`);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const userId = req.user.id;
    const roleId = req.user.role_id; // Assume 2 = Tutor, 3 = Student

    // 1. Basic Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return response(
        req,
        res,
        "Change Password",
        false,
        400,
        null,
        "All fields are required",
      );
    }

    if (newPassword !== confirmPassword) {
      return response(
        req,
        res,
        "Change Password",
        false,
        400,
        null,
        "New passwords do not match",
      );
    }

    // 2. Fetch User from correct table
    let user;
    if (roleId === 2) {
      user = await TutorModel.getTutorById(userId); // You might need to add a basic getById to tutorModel
    } else if (roleId === 3) {
      user = await StudentModel.getStudentById(userId);
    }

    if (!user) {
      return response(
        req,
        res,
        "Change Password",
        false,
        404,
        null,
        "User not found",
      );
    }

    // 3. Verify Current Password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return response(
        req,
        res,
        "Change Password",
        false,
        400,
        null,
        "Incorrect current password",
      );
    }

    // 4. Hash and Update New Password
    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    if (roleId === 2) {
      await TutorModel.updatePassword(userId, hashedNewPassword);
    } else {
      await StudentModel.updatePassword(userId, hashedNewPassword);
    }

    return response(
      req,
      res,
      "Change Password",
      true,
      200,
      null,
      "Password updated successfully",
    );
  } catch (err) {
    next(err);
  }
};
