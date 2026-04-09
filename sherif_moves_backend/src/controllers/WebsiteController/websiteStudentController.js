import * as StudentModel from "../../models/WebsiteModels/websiteStudentModel.js";
import response from "../../helper/Response.js";
import bcrypt from "bcryptjs";
import { generateRandomPassword } from "../../utils/passwordGenerator.js";

export const webCreateStudent = async (req, res, next) => {
  try {
    const {
      student_name,
      gender,
      mobile_no,
      email,
      batch_id,
      branch_id,
      payment_status,
      parental_number,
      address,
      how_did_you_find_us,
      date_of_birth,
      age,
      experience,
      level,
    } = req.body;

    // Validation (Added age and experience as required)
    if (
      !student_name ||
      !gender ||
      !mobile_no ||
      !email ||
      !batch_id ||
      !branch_id ||
      !date_of_birth ||
      age === undefined ||
      !experience
    ) {
      return response(req, res, "Create Student", false, 400, null, "Required fields missing");
    }

    // Set default level = 1 (Beginner) if not provided or null
    const studentLevel = level !== undefined && level !== null ? level : 1;

    if (studentLevel !== 1 && !(await StudentModel.checkLevelExists(studentLevel))) {
      return response(req, res, "Create Student", false, 400, null, "Invalid Level ID");
    }

    const duplicate = await StudentModel.checkDuplicate(email, mobile_no);
    if (duplicate) {
      const field = duplicate.email === email ? "Email" : "Mobile Number";
      return response(req, res, "Create Student", false, 400, null, `${field} already registered`);
    }

    const rawPassword = generateRandomPassword(10);
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const resultId = await StudentModel.webCreateStudent({
      student_name,
      gender,
      mobile_no,
      email,
      password: hashedPassword,
      original_password: rawPassword,
      batch_id,
      branch_id,
      payment_status: payment_status || "Pending",
      parental_number: parental_number || null,
      address: address || null,
      how_did_you_find_us: how_did_you_find_us || null,
      date_of_birth,
      age,
      experience,
      level: studentLevel,        
      created_by: 1,
    });

    return response(req, res, "Create Student", true, 201, { id: resultId }, "Student created successfully");
  } catch (err) {
    next(err);
  }
};

export const webGetStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) return response(req, res, "Get Student", false, 400, null, "Student ID is required");

    const student = await StudentModel.webGetStudentById(id);
    if (!student) return response(req, res, "Get Student", false, 404, null, "Student not found");

    return response(req, res, "Get Student", true, 200, student, "Student fetched successfully");
  } catch (err) {
    next(err);
  }
};

export const webFindStudentByEmail = async (req, res, next) => {
  try {

    const { email } = req.body;

    if (!email) {
      return response(req, res, "Find Student", false, 400, null, "Email is required");
    }

    const student = await StudentModel.webFindStudentByEmail(email);

    if (!student) {
      return response(req, res, "Find Student", false, 404, null, "Student not found");
    }

    return response(req, res, "Find Student", true, 200, student, "Student found");

  } catch (err) {
    next(err);
  }
};

export const webEnrollStudent = async (req, res, next) => {
  try {

    const { student_id, batch_id, branch_id } = req.body;

    if (!student_id || !batch_id || !branch_id) {
      return response(req, res, "Enroll Student", false, 400, null, "Required fields missing");
    }

    // Get student
    const student = await StudentModel.webGetStudentById(student_id);

    if (!student) {
      return response(req, res, "Enroll Student", false, 404, null, "Student not found");
    }

    // Check batch dates
    const batch = await StudentModel.getBatchById(batch_id);

    if (!batch) {
      return response(req, res, "Enroll Student", false, 404, null, "Batch not found");
    }

    const today = new Date();

    if (today < new Date(batch.start_date) || today > new Date(batch.end_date)) {
      return response(
        req,
        res,
        "Enroll Student",
        false,
        400,
        null,
        "Batch enrollment period is closed"
      );
    }

    // If student already in same batch with paid status
    if (
      student.batch_id === batch_id &&
      student.payment_status === "Paid"
    ) {
      return response(
        req,
        res,
        "Enroll Student",
        false,
        400,
        null,
        "Student already enrolled in this batch"
      );
    }

    // Enroll student
    await StudentModel.webEnrollStudent(student_id, batch_id, branch_id);

    return response(
      req,
      res,
      "Enroll Student",
      true,
      200,
      null,
      "Student enrolled successfully"
    );

  } catch (err) {
    next(err);
  }
};