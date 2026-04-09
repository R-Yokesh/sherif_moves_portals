import * as StudentModel from "../../models/AdminModels/studentModel.js";
import response from "../../helper/Response.js";
import bcrypt from "bcryptjs";
import { sendStudentWelcomeEmail } from "../../config/emailConfig.js";
import { generateRandomPassword } from "../../utils/passwordGenerator.js";

// =============================================
// CREATE STUDENT
// =============================================
export const createStudent = async (req, res, next) => {
    try {
        const {
            student_name, gender, mobile_no, email,
            batch_id, branch_id, payment_status,
            parental_number, address, how_did_you_find_us,
            date_of_birth, level
        } = req.body;

        if (!student_name || !gender || !mobile_no || !batch_id || !branch_id || !email) {
            return response(req, res, "Create Student", false, 400, null, "Required fields missing");
        }

        const duplicate = await StudentModel.checkDuplicate(email, mobile_no);
        if (duplicate) {
            const field = duplicate.email === email ? "Email" : "Mobile Number";
            return response(req, res, "Create Student", false, 400, null, `${field} already registered`);
        }

        const rawPassword = generateRandomPassword(10);
        const hashedPassword = await bcrypt.hash(rawPassword, 10);

        const resultId = await StudentModel.createStudent({
            student_name, gender, mobile_no, email,
            password: hashedPassword,
            batch_id, branch_id,
            payment_status: payment_status || "Pending",
            parental_number: parental_number || null,
            address: address || null,
            how_did_you_find_us: how_did_you_find_us || null,
            date_of_birth: date_of_birth || null,
            level: level || null,
            created_by: req.user?.id || 1,
        });

        try {
            await sendStudentWelcomeEmail({ email, name: student_name, password: rawPassword });
        } catch (emailErr) {
            console.error("Email failed but student created:", emailErr);
        }

        return response(req, res, "Create Student", true, 201, { id: resultId }, "Student created successfully.");
    } catch (err) {
        next(err);
    }
};

// =============================================
// GET ALL STUDENTS
// =============================================
export const getStudents = async (req, res, next) => {
    try {
        const data = await StudentModel.getAllStudents();
        return response(req, res, "Fetch Students", true, 200, data, "Students fetched successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// GET STUDENT BY ID
// =============================================
export const getStudentById = async (req, res, next) => {
    try {
        const data = await StudentModel.getStudentById(req.params.id);
        if (!data) return response(req, res, "Fetch Student", false, 404, null, "Student not found");
        return response(req, res, "Fetch Student", true, 200, data, "Student details fetched successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// UPDATE STUDENT
// =============================================
export const updateStudent = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { email, mobile_no } = req.body;

        const existing = await StudentModel.getStudentById(id);
        if (!existing) return response(req, res, "Update Student", false, 404, null, "Student not found");

        if (email || mobile_no) {
            const duplicate = await StudentModel.checkDuplicate(
                email || existing.email,
                mobile_no || existing.mobile_no,
                id
            );
            if (duplicate) {
                const field = duplicate.email === email ? "Email" : "Mobile Number";
                return response(req, res, "Update Student", false, 400, null, `${field} already in use by another student`);
            }
        }

        const updateData = {
            ...existing,
            ...req.body,
            updated_by: req.user?.id || 1,
        };

        await StudentModel.updateStudent(id, updateData);
        return response(req, res, "Update Student", true, 200, null, "Student updated successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// DELETE STUDENT (Soft)
// =============================================
export const deleteStudent = async (req, res, next) => {
    try {
        await StudentModel.deleteStudent(req.params.id, req.user?.id || 1);
        return response(req, res, "Delete Student", true, 200, null, "Student deleted successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// FULL STUDENT DETAILS (Admin)
// =============================================
export const studentDetailsById = async (req, res, next) => {
    try {
        const data = await StudentModel.studentDetailsById(req.params.id);
        if (!data) return response(req, res, "Student Details", false, 404, null, "Student not found");
        return response(req, res, "Student Details", true, 200, data, "Student details fetched successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// UPGRADE STUDENT TO NEXT BATCH/LEVEL
// =============================================
export const upgradeStudentBatch = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { new_batch_id, payment_status, change_reason } = req.body;

        if (!new_batch_id) {
            return response(req, res, "Upgrade Student Batch", false, 400, null, "new_batch_id is required");
        }

        const validPaymentStatuses = ["Paid", "Pending"];
        if (payment_status && !validPaymentStatuses.includes(payment_status)) {
            return response(
                req, res, "Upgrade Student Batch", false, 400, null,
                "payment_status must be 'Paid' or 'Pending'"
            );
        }

        // Fetch current student with batch & level info
        const student = await StudentModel.getStudentWithBatchLevel(id);
        if (!student) {
            return response(req, res, "Upgrade Student Batch", false, 404, null, "Student not found");
        }

        // Fetch new batch
        const newBatch = await StudentModel.getBatchById(new_batch_id);
        if (!newBatch) {
            return response(req, res, "Upgrade Student Batch", false, 404, null, "New batch not found or inactive");
        }

        // Ensure same branch
        if (parseInt(newBatch.branch_id) !== parseInt(student.branch_id)) {
            return response(
                req, res, "Upgrade Student Batch", false, 400, null,
                "New batch does not belong to the student's branch"
            );
        }

        // Prevent assigning the same batch
        if (parseInt(new_batch_id) === parseInt(student.batch_id)) {
            return response(
                req, res, "Upgrade Student Batch", false, 400, null,
                "Student is already assigned to this batch"
            );
        }

        // Resolve new level id — done in model layer, not inline here
        const newLevelId = await StudentModel.getLevelIdByName(newBatch.level);

        const finalPaymentStatus = payment_status || "Pending";

        await StudentModel.upgradeStudentBatchLevel({
            studentId: id,
            previousBatchId: student.batch_id,
            newBatchId: new_batch_id,
            previousLevelId: student.level_id || null,
            newLevelId: newLevelId || null,
            previousPaymentStatus: student.payment_status,
            newPaymentStatus: finalPaymentStatus,
            changeReason: change_reason || "Batch Completion - Level Upgrade",
            updatedBy: req.user?.id || 1,
        });

        return response(req, res, "Upgrade Student Batch", true, 200, {
            student_id: id,
            previous_batch_id: student.batch_id,
            new_batch_id,
            previous_payment_status: student.payment_status,
            new_payment_status: finalPaymentStatus,
        }, "Student batch upgraded successfully");

    } catch (err) {
        next(err);
    }
};

// =============================================
// GET STUDENT BATCH HISTORY
// =============================================
export const getStudentBatchHistory = async (req, res, next) => {
    try {
        const { id } = req.params;

        const student = await StudentModel.getStudentById(id);
        if (!student) return response(req, res, "Batch History", false, 404, null, "Student not found");

        const data = await StudentModel.getStudentBatchHistory(id);
        return response(req, res, "Batch History", true, 200, data, "Batch history fetched successfully");
    } catch (err) {
        next(err);
    }
};

export const getBatchesByStudentBranch = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    if (!studentId) {
      return response(
        req,
        res,
        "Get Batches by Student Branch",
        false,
        400,
        null,
        "Student ID is required"
      );
    }

    const data = await StudentModel.getBatchesByStudentBranch(studentId);

    if (data === null) {
      return response(
        req,
        res,
        "Get Batches by Student Branch",
        false,
        404,
        null,
        "Student not found"
      );
    }

    return response(
      req,
      res,
      "Batches by Student Branch",
      true,
      200,
      data,
      "Batches fetched successfully"
    );

  } catch (err) {
    next(err);
  }
};