import * as BranchStudentModel from "../../models/BranchAdminModels/branchStudentModel.js";
import response from "../../helper/Response.js";
import bcrypt from "bcryptjs";
import { sendStudentWelcomeEmail } from "../../config/emailConfig.js";
import { generateRandomPassword } from "../../utils/passwordGenerator.js";

// =============================================
// CREATE STUDENT — BRANCH ADMIN
// Branch admin can only create students within their own branch's batches.
// =============================================
export const createStudent = async (req, res, next) => {
    try {
        const {
            student_name, gender, mobile_no, email,
            batch_id, payment_status,
            parental_number, address, how_did_you_find_us,
            date_of_birth, level
        } = req.body;

        const branch_id = req.user.branch_id;

        if (!student_name || !gender || !mobile_no || !batch_id || !email) {
            return response(req, res, "Create Student", false, 400, null, "Required fields missing");
        }

        // Ensure the batch belongs to this branch
        const batch = await BranchStudentModel.checkBatchBelongsToBranch(batch_id, branch_id);
        if (!batch) {
            return response(req, res, "Create Student", false, 403, null, "Batch does not belong to your branch");
        }

        const duplicate = await BranchStudentModel.checkDuplicate(email, mobile_no, branch_id);
        if (duplicate) {
            const field = duplicate.email === email ? "Email" : "Mobile Number";
            return response(req, res, "Create Student", false, 400, null, `${field} already registered`);
        }

        const rawPassword = generateRandomPassword(10);
        const hashedPassword = await bcrypt.hash(rawPassword, 10);

        const resultId = await BranchStudentModel.createStudent({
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
// GET ALL STUDENTS — BRANCH ADMIN
// =============================================
export const getStudents = async (req, res, next) => {
    try {
        const branch_id = req.user.branch_id;
        const data = await BranchStudentModel.getAllStudentsByBranch(branch_id);
        return response(req, res, "Fetch Students", true, 200, data, "Students fetched successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// GET STUDENT BY ID — BRANCH ADMIN
// =============================================
export const getStudentById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const branch_id = req.user.branch_id;

        const data = await BranchStudentModel.getStudentById(id, branch_id);
        if (!data) {
            return response(req, res, "Fetch Student", false, 404, null, "Student not found");
        }

        return response(req, res, "Fetch Student", true, 200, data, "Student details fetched successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// UPDATE STUDENT — BRANCH ADMIN
// =============================================
export const updateStudent = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { email, mobile_no, batch_id } = req.body;
        const branch_id = req.user.branch_id;

        const existing = await BranchStudentModel.getStudentById(id, branch_id);
        if (!existing) {
            return response(req, res, "Update Student", false, 404, null, "Student not found");
        }

        // If batch is being changed, verify new batch belongs to this branch
        if (batch_id && parseInt(batch_id) !== parseInt(existing.batch_id)) {
            const batch = await BranchStudentModel.checkBatchBelongsToBranch(batch_id, branch_id);
            if (!batch) {
                return response(req, res, "Update Student", false, 403, null, "Batch does not belong to your branch");
            }
        }

        if (email || mobile_no) {
            const duplicate = await BranchStudentModel.checkDuplicate(
                email || existing.email,
                mobile_no || existing.mobile_no,
                branch_id,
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

        await BranchStudentModel.updateStudent(id, updateData, branch_id);
        return response(req, res, "Update Student", true, 200, null, "Student updated successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// DELETE STUDENT — BRANCH ADMIN (Soft Delete)
// =============================================
export const deleteStudent = async (req, res, next) => {
    try {
        const { id } = req.params;
        const branch_id = req.user.branch_id;

        const existing = await BranchStudentModel.getStudentById(id, branch_id);
        if (!existing) {
            return response(req, res, "Delete Student", false, 404, null, "Student not found");
        }

        await BranchStudentModel.deleteStudent(id, branch_id, req.user?.id || 1);
        return response(req, res, "Delete Student", true, 200, null, "Student deleted successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// FULL STUDENT DETAILS — BRANCH ADMIN
// =============================================
export const studentDetailsById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const branch_id = req.user.branch_id;

        const data = await BranchStudentModel.studentDetailsById(id, branch_id);
        if (!data) {
            return response(req, res, "Student Details", false, 404, null, "Student not found in your branch");
        }

        return response(req, res, "Student Details", true, 200, data, "Student details fetched successfully");
    } catch (err) {
        next(err);
    }
};

// =============================================
// UPGRADE STUDENT BATCH — BRANCH ADMIN
// =============================================
export const upgradeStudentBatch = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { new_batch_id, payment_status, change_reason } = req.body;
        const branch_id = req.user.branch_id;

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

        // Fetch current student (branch-scoped — ensures the student belongs here)
        const student = await BranchStudentModel.getStudentWithBatchLevel(id, branch_id);
        if (!student) {
            return response(req, res, "Upgrade Student Batch", false, 404, null, "Student not found in your branch");
        }

        // Fetch new batch (branch-scoped — ensures the target batch also belongs here)
        const newBatch = await BranchStudentModel.getBatchById(new_batch_id, branch_id);
        if (!newBatch) {
            return response(
                req, res, "Upgrade Student Batch", false, 404, null,
                "New batch not found or does not belong to your branch"
            );
        }

        // Prevent assigning the same batch
        if (parseInt(new_batch_id) === parseInt(student.batch_id)) {
            return response(
                req, res, "Upgrade Student Batch", false, 400, null,
                "Student is already assigned to this batch"
            );
        }

        // Resolve new level id from master_level — no inline db imports
        const newLevelId = await BranchStudentModel.getLevelIdByName(newBatch.level);

        const finalPaymentStatus = payment_status || "Pending";

        await BranchStudentModel.upgradeStudentBatchLevel({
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
// GET STUDENT BATCH HISTORY — BRANCH ADMIN
// =============================================
export const getStudentBatchHistory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const branch_id = req.user.branch_id;

        // Verify student belongs to this branch
        const student = await BranchStudentModel.getStudentById(id, branch_id);
        if (!student) {
            return response(req, res, "Batch History", false, 404, null, "Student not found in your branch");
        }

        const data = await BranchStudentModel.getStudentBatchHistory(id);
        return response(req, res, "Batch History", true, 200, data, "Batch history fetched successfully");
    } catch (err) {
        next(err);
    }
};