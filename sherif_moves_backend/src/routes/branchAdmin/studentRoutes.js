import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";
import {
    createStudent,
    getStudents,
    getStudentById,
    studentDetailsById,
    updateStudent,
    deleteStudent,
    upgradeStudentBatch,
    getStudentBatchHistory,
} from "../../controllers/BranchAdminController/branchStudentController.js";

const BranchStudentRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Branch Admin - Student Management
 *     description: Branch Admin management of students in their branch
 */

/**
 * @swagger
 * /api/branches/students:
 *   get:
 *     summary: Get all students in your branch
 *     tags: [Branch Admin - Student Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Students fetched successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied - Branch Admin only
 */
BranchStudentRouter.get("/", protect, branchScope(4), getStudents);

/**
 * @swagger
 * /api/branches/students:
 *   post:
 *     summary: Register a new student in your branch
 *     tags: [Branch Admin - Student Management]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_name
 *               - gender
 *               - mobile_no
 *               - email
 *               - batch_id
 *             properties:
 *               student_name:
 *                 type: string
 *               gender:
 *                 type: string
 *                 enum: [Male, Female, Prefer not to say]
 *               mobile_no:
 *                 type: string
 *               email:
 *                 type: string
 *               batch_id:
 *                 type: integer
 *               level:
 *                 type: integer
 *               payment_status:
 *                 type: string
 *                 enum: [Pending, Paid]
 *               parental_number:
 *                 type: string
 *               address:
 *                 type: string
 *               how_did_you_find_us:
 *                 type: string
 *                 enum:
 *                   - Google Search/Maps
 *                   - Instagram
 *                   - Facebook
 *                   - Our Website/Blog
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Student created successfully
 *       400:
 *         description: Required fields missing or duplicate email/mobile
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied or batch not in your branch
 */
BranchStudentRouter.post("/", protect, branchScope(4), createStudent);

// ─── IMPORTANT: Static/specific routes MUST come before dynamic /:id routes ───
// /details/:id and /:id/upgrade_batch and /:id/batch-history are all fine because
// they have a different structure than /:id. But /details/:id vs /:id must be ordered
// correctly — details first.

/**
 * @swagger
 * /api/branches/students/details/{id}:
 *   get:
 *     summary: Get full student profile (Branch Admin)
 *     tags: [Branch Admin - Student Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Student details fetched successfully
 *       404:
 *         description: Student not found in your branch
 */
BranchStudentRouter.get("/details/:id", protect, branchScope(4), studentDetailsById);

/**
 * @swagger
 * /api/branches/students/{id}:
 *   get:
 *     summary: Get student by ID (must belong to your branch)
 *     tags: [Branch Admin - Student Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Student details fetched successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
BranchStudentRouter.get("/:id", protect, branchScope(4), getStudentById);

/**
 * @swagger
 * /api/branches/students/{id}:
 *   put:
 *     summary: Update student (must belong to your branch)
 *     tags: [Branch Admin - Student Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               student_name:
 *                 type: string
 *               gender:
 *                 type: string
 *                 enum: [Male, Female, Prefer not to say]
 *               mobile_no:
 *                 type: string
 *               email:
 *                 type: string
 *               batch_id:
 *                 type: integer
 *               payment_status:
 *                 type: string
 *                 enum: [Pending, Paid]
 *               parental_number:
 *                 type: string
 *               address:
 *                 type: string
 *               how_did_you_find_us:
 *                 type: string
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *               age:
 *                 type: integer
 *               experience:
 *                 type: string
 *                 enum: [Beginner, Intermediate, Advanced]
 *               level:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Student updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied or student not in your branch
 *       404:
 *         description: Student not found
 */
BranchStudentRouter.put("/:id", protect, branchScope(4), updateStudent);

/**
 * @swagger
 * /api/branches/students/{id}:
 *   delete:
 *     summary: Delete student (must belong to your branch)
 *     tags: [Branch Admin - Student Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Student deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Student not found
 */
BranchStudentRouter.delete("/:id", protect, branchScope(4), deleteStudent);

/**
 * @swagger
 * /api/branches/students/{id}/upgrade_batch:
 *   post:
 *     summary: Upgrade student to a new batch/level (must belong to your branch)
 *     tags: [Branch Admin - Student Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - new_batch_id
 *             properties:
 *               new_batch_id:
 *                 type: integer
 *                 example: 5
 *               payment_status:
 *                 type: string
 *                 enum: [Paid, Pending]
 *                 example: Pending
 *               change_reason:
 *                 type: string
 *                 example: "Completed Beginner batch"
 *     responses:
 *       200:
 *         description: Student batch upgraded successfully
 *       400:
 *         description: Validation error or same batch assigned
 *       403:
 *         description: Student or batch not in your branch
 *       404:
 *         description: Student or batch not found
 */
BranchStudentRouter.post("/:id/upgrade_batch", protect, branchScope(4), upgradeStudentBatch);

/**
 * @swagger
 * /api/branches/students/{id}/batch-history:
 *   get:
 *     summary: Get student batch/level upgrade history (must belong to your branch)
 *     tags: [Branch Admin - Student Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Batch history fetched successfully
 *       404:
 *         description: Student not found in your branch
 */
BranchStudentRouter.get("/:id/batch-history", protect, branchScope(4), getStudentBatchHistory);

export default BranchStudentRouter;