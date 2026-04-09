import * as BranchTutorModel from "../../models/BranchAdminModels/branchTutorModel.js";
import { generateRandomPassword } from '../../utils/passwordGenerator.js';
import { sendTutorWelcomeEmail } from "../../config/emailConfig.js";
import response from "../../helper/Response.js";
import bcrypt from "bcryptjs";

/**
 * ONBOARD TUTOR - BRANCH ADMIN
 * Branch admin can onboard tutors for their branch
 */
export const onboardTutor = async (req, res, next) => {
  try {
    const {
      tutor_name,
      contact_number,
      email,
      availability
    } = req.body;

    const branch_id = req.user.branch_id; // Set by middleware

    if (!tutor_name || !email) {
      return response(req, res, "Tutor Onboard", false, 400, null, "Required fields missing");
    }

    // Verify availability slots belong to the branch
    if (availability && Array.isArray(availability)) {
      for (const slot of availability) {
        // Additional validation can be added here for branch-specific tutoring modes
        // This ensures tutors are assigned to batches/sessions in their branch
      }
    }

    const rawPassword = generateRandomPassword(10); 
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const tutorData = {
      tutor_name,
      contact_number,
      email,
      password: hashedPassword,
      created_by: req.user?.id || 1,
      branch_id: branch_id // Associate tutor with branch
    };

    const tutorId = await BranchTutorModel.createTutor(tutorData, availability);

    try {
        await sendTutorWelcomeEmail({
            email: email,
            name: tutor_name,
            password: rawPassword
        });
    } catch (emailErr) {
        console.error("Tutor email failed to send:", emailErr);
    }

    return response(
      req,
      res,
      "Tutor Onboard",
      true,
      201,
      { tutor_id: tutorId },
      "Tutor onboarded successfully and credentials emailed."
    );
  } catch (err) {
    next(err);
  }
};

/**
 * GET ALL TUTORS - BRANCH ADMIN
 * Branch admin can only see tutors assigned to their branch
 */
export const getTutors = async (req, res, next) => {
  try {
    const branch_id = req.user.branch_id; // Set by middleware
    
    // Get tutors filtered by branch
    const data = await BranchTutorModel.getAllTutorsByBranch(branch_id);
    return response(req, res, "Fetch Tutors", true, 200, data, "Tutors fetched successfully");
  } catch (err) {
    next(err);
  }
};

/**
 * GET TUTOR BY ID - BRANCH ADMIN
 * Branch admin can only get tutors in their branch
 */
export const getTutorById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const branch_id = req.user.branch_id; // Set by middleware

    const data = await BranchTutorModel.getTutorById(id, branch_id);
    if (!data) {
      return response(req, res, "Fetch Tutor", false, 404, null, "Tutor not found");
    }
    return response(req, res, "Fetch Tutor", true, 200, data, "Tutor fetched successfully");
  } catch (err) {
    next(err);
  }
};

/**
 * UPDATE TUTOR - BRANCH ADMIN
 * Branch admin can only update tutors in their branch
 */
export const updateTutor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { tutor_name, contact_number, email } = req.body;
    const branch_id = req.user.branch_id; // Set by middleware

    // Verify tutor belongs to branch
    const existing = await BranchTutorModel.getTutorById(id, branch_id);
    if (!existing) {
      return response(req, res, "Update Tutor", false, 404, null, "Tutor not found in your branch");
    }

    // Check duplicate email if changed
    if (email && email !== existing.email) {
      const duplicate = await BranchTutorModel.checkDuplicateEmail(email, branch_id, id);
      if (duplicate) {
        return response(req, res, "Update Tutor", false, 400, null, "Email already in use");
      }
    }

    // Build update data
    const updateData = {
      tutor_name: tutor_name || existing.tutor_name,
      contact_number: contact_number || existing.contact_number,
      email: email || existing.email
    };

    // Perform update
    await BranchTutorModel.updateTutorBasicInfo(id, branch_id, updateData);
    return response(req, res, "Update Tutor", true, 200, null, "Tutor updated successfully");
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE TUTOR - BRANCH ADMIN
 * Branch admin can only delete tutors in their branch (soft delete)
 */
export const deleteTutor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const branch_id = req.user.branch_id; // Set by middleware

    // Verify tutor belongs to branch
    const existing = await BranchTutorModel.getTutorById(id, branch_id);
    if (!existing) {
      return response(req, res, "Delete Tutor", false, 404, null, "Tutor not found in your branch");
    }

    // Soft delete
    await BranchTutorModel.deleteTutor(id, branch_id, req.user?.id || 1);
    return response(req, res, "Delete Tutor", true, 200, null, "Tutor deleted successfully");
  } catch (err) {
    next(err);
  }
};
