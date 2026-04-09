// Change this line
import { createTutor } from "../../models/AdminModels/tutorModel.js"; 
import * as TutorModel from "../../models/AdminModels/tutorModel.js";
import { generateRandomPassword } from '../../utils/passwordGenerator.js';
import { sendTutorWelcomeEmail } from "../../config/emailConfig.js";
import response from "../../helper/Response.js";
import bcrypt from "bcryptjs";

export const onboardTutor = async (req, res, next) => {
  try {
    const {
      tutor_name,
      contact_number,
      email,
      branch_id,
      availability
    } = req.body;

    if (!tutor_name || !email) {
      return response(req, res, "Tutor Onboard", false, 400, null, "Required fields missing (tutor_name, email)");
    }

    if (!branch_id) {
      return response(req, res, "Tutor Onboard", false, 400, null, "Branch ID is required");
    }

    const rawPassword = generateRandomPassword(10); 
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const tutorData = {
      tutor_name,
      contact_number,
      email,
      password: hashedPassword,
      branch_id,
      created_by: req.user?.id || 1
    };

    // Call the function directly (no TutorModel. prefix needed now)
    const tutorId = await createTutor(tutorData, availability);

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
 * GET ALL TUTORS - ADMIN
 * Admin can see tutors from all branches
 */
export const getTutors = async (req, res, next) => {
  try {
    const data = await TutorModel.getAllTutors();
    return response(req, res, "Fetch Tutors", true, 200, data, "Tutors fetched successfully");
  } catch (err) {
    next(err);
  }
};

export const getAvailableTutorsAll = async (req, res, next) => {
  try {
    const data = await TutorModel.getAvailableTutorsAll();
    return response(
      req,
      res,
      "Fetch Available Tutors",
      true,
      200,
      data,
      "Available tutors fetched successfully"
    );
  } catch (err) {
    next(err);
  }
};

/**
 * UPDATE TUTOR - ADMIN
 * Admin can update tutor details (name, contact, email)
 */
export const updateTutor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { tutor_name, contact_number, email } = req.body;

    if (!id) {
      return response(req, res, "Update Tutor", false, 400, null, "Tutor ID is required");
    }

    // Check if tutor exists
    const existing = await TutorModel.getTutorById(id);
    if (!existing) {
      return response(req, res, "Update Tutor", false, 404, null, "Tutor not found");
    }

    // Check email uniqueness if email is being updated
    if (email && email !== existing.email) {
      const duplicate = await TutorModel.findByEmail(email);
      if (duplicate) {
        return response(req, res, "Update Tutor", false, 400, null, "Email already in use");
      }
    }

    const updateData = {
      tutor_name: tutor_name || existing.tutor_name,
      contact_number: contact_number || existing.contact_number,
      email: email || existing.email,
      updated_by: req.user?.id || 1
    };

    await TutorModel.updateTutor(id, updateData);
    return response(req, res, "Update Tutor", true, 200, null, "Tutor updated successfully");
  } catch (err) {
    next(err);
  }
};

/**
 * GET TUTOR BY ID - ADMIN
 * Admin can get specific tutor details
 */
export const getTutorById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!id) {
      return response(req, res, "Fetch Tutor", false, 400, null, "Tutor ID is required");
    }

    const tutor = await TutorModel.getTutorById(id);
    if (!tutor) {
      return response(req, res, "Fetch Tutor", false, 404, null, "Tutor not found");
    }

    return response(req, res, "Fetch Tutor", true, 200, tutor, "Tutor fetched successfully");
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE TUTOR - ADMIN
 * Admin can delete (soft delete) a tutor
 */
export const deleteTutor = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!id) {
      return response(req, res, "Delete Tutor", false, 400, null, "Tutor ID is required");
    }

    const existing = await TutorModel.getTutorById(id);
    if (!existing) {
      return response(req, res, "Delete Tutor", false, 404, null, "Tutor not found");
    }

    await TutorModel.deleteTutor(id, req.user?.id || 1);
    return response(req, res, "Delete Tutor", true, 200, null, "Tutor deleted successfully");
  } catch (err) {
    next(err);
  }
};