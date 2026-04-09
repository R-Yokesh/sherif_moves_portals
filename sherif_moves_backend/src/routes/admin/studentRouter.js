import express from "express";
import { protect } from "../../middlewares/authMiddleware.js";
import {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    studentDetailsById,
    getStudentBatchHistory,
    upgradeStudentBatch,
    getBatchesByStudentBranch
} from "../../controllers/admin/studentController.js";

const StudentRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Student Management
 *     description: Manage student registrations and batch assignments
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     StudentRequestBody:
 *       type: object
 *       required:
 *         - student_name
 *         - gender
 *         - mobile_no
 *         - batch_id
 *         - branch_id
 *       properties:
 *         student_name:
 *           type: string
 *           example: "John Doe"
 *         gender:
 *           type: string
 *           enum: [Male, Female, Other]
 *           example: "Male"
 *         mobile_no:
 *           type: string
 *           example: "9876543210"
 *         email:
 *           type: string
 *           example: "john@example.com"
 *         batch_id:
 *           type: integer
 *           description: ID from master_batches
 *           example: 1
 *         branch_id:
 *           type: integer
 *           description: ID from master_branches
 *           example: 2
 *         payment_status:
 *           type: string
 *           enum: [Pending, Paid]
 *           example: "Pending"
 */

/**
 * @swagger
 * /api/admin/students:
 *   get:
 *     summary: Get all active students
 *     tags: [Student Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Students fetched successfully
 */
StudentRouter.get("/", protect, getStudents);

/**
 * @swagger
 * /api/admin/students:
 *   post:
 *     summary: Register a new student
 *     tags: [Student Management]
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
 *               - branch_id
 *               - level
 *             properties:
 *               student_name:
 *                 type: string
 *                 example: John Doe
 *               gender:
 *                 type: string
 *                 example: Male
 *               mobile_no:
 *                 type: string
 *                 example: "9876543210"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: student@example.com
 *               batch_id:
 *                 type: integer
 *                 example: 2
 *               branch_id:
 *                 type: integer
 *                 example: 1
 *               level:
 *                 type: integer
 *                 example: 1
 *               payment_status:
 *                 type: string
 *                 example: Paid
 *               parental_number:
 *                 type: string
 *                 example: "9123456780"
 *               address:
 *                 type: string
 *                 example: 12 Street, Chennai
 *               how_did_you_find_us:
 *                 type: string
 *                 enum:
 *                   - Google Search/Maps
 *                   - Instagram
 *                   - Facebook
 *                   - Our Website/Blog
 *                 example: Instagram
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 example: "2012-05-20"
 *     responses:
 *       201:
 *         description: Student registered successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
StudentRouter.post("/", protect, createStudent);

// ─── IMPORTANT: Static/specific routes MUST come before dynamic /:id routes ───
// If /details/:id is placed after /:id, Express will match /:id with id="details"
// and never reach the details handler.

/**
 * @swagger
 * /api/admin/students/details/{id}:
 *   get:
 *     summary: Get full student profile (Admin)
 *     tags: [Student Management]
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
 *         description: Student profile fetched successfully
 *       404:
 *         description: Student not found
 */
StudentRouter.get("/details/:id", protect, studentDetailsById);

/**
 * @swagger
 * /api/admin/students/{id}:
 *   get:
 *     summary: Get student by ID
 *     tags: [Student Management]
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
 *         description: Student not found
 */
StudentRouter.get("/:id", protect, getStudentById);

/**
 * @swagger
 * /api/admin/students/{id}:
 *   put:
 *     summary: Update student details
 *     tags: [Student Management]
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
 *             $ref: '#/components/schemas/StudentRequestBody'
 *     responses:
 *       200:
 *         description: Student updated successfully
 *       404:
 *         description: Student not found
 */
StudentRouter.put("/:id", protect, updateStudent);

/**
 * @swagger
 * /api/admin/students/{id}:
 *   delete:
 *     summary: Delete a student (Soft Delete)
 *     tags: [Student Management]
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
 */
StudentRouter.delete("/:id", protect, deleteStudent);

/**
 * @swagger
 * /api/admin/students/{id}/upgrade_batch:
 *   post:
 *     summary: Upgrade student to a new batch/level after completion
 *     tags: [Student Management]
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
 *         description: Validation error
 *       404:
 *         description: Student or batch not found
 */
StudentRouter.post("/:id/upgrade_batch", protect, upgradeStudentBatch);

/**
 * @swagger
 * /api/admin/students/{id}/batch-history:
 *   get:
 *     summary: Get student batch/level upgrade history
 *     tags: [Student Management]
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
 *         description: Student not found
 */
StudentRouter.get("/:id/batch-history", protect, getStudentBatchHistory);

/**
 * @swagger
 * /api/admin/students/batches/{studentId}:
 *   get:
 *     summary: Get all batches in a student's branch
 *     tags: [Student Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the student
 *     responses:
 *       200:
 *         description: Batches fetched successfully
 *       400:
 *         description: Student ID is required
 *       404:
 *         description: Student not found
 */
StudentRouter.get("/batches/:studentId", getBatchesByStudentBranch);

export default StudentRouter;