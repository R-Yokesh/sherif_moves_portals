import express from "express";
import {
  webCreateStudent,
  webGetStudentById,
  webFindStudentByEmail,
  webEnrollStudent
} from "../../controllers/WebsiteController/websiteStudentController.js";

const WebsiteStudentRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Website - Student Management
 *     description: APIs for student registration and profile management from the website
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
 *         - email
 *         - batch_id
 *         - branch_id
 *         - date_of_birth
 *         - age
 *         - experience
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
 *           example: 1
 *         date_of_birth:
 *           type: string
 *           format: date
 *           example: "2000-01-01"
 *         age:
 *           type: integer
 *           description: Auto-calculated age from DOB
 *           example: 24
 *         experience:
 *           type: string
 *           enum: [Beginner, Intermediate, Advanced]
 *           example: "Beginner"
 *         payment_status:
 *           type: string
 *           enum: [Pending, Paid]
 *           example: "Pending"
 *         parental_number:
 *           type: string
 *           example: "9123456789"
 *         address:
 *           type: string
 *           example: "123, Street Name, City"
 *         how_did_you_find_us:
 *           type: string
 *           enum:
 *             - Google Search/Maps
 *             - Instagram
 *             - Whatsapp
 *             - Facebook
 *             - Our Website/Blog
 *           example: "Instagram"
 */

/**
 * @swagger
 * /api/website/students:
 *   post:
 *     summary: Register a new website student
 *     tags: [Website - Student Management]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StudentRequestBody'
 *     responses:
 *       201:
 *         description: Student registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *       400:
 *         description: Required fields missing or duplicate data
 *       500:
 *         description: Internal server error
 */
WebsiteStudentRouter.post("/", webCreateStudent);

/**
 * @swagger
 * /api/website/students/{id}:
 *   get:
 *     summary: Get website student details by ID
 *     tags: [Website - Student Management]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Student details fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     student_name:
 *                       type: string
 *                     age:
 *                       type: integer
 *                     experience:
 *                       type: string
 *                     batch_name:
 *                       type: string
 *       404:
 *         description: Student not found
 */
WebsiteStudentRouter.get("/:id", webGetStudentById);

/**
 * @swagger
 * /api/website/students/find-by-email:
 *   post:
 *     summary: Find existing student by email
 *     tags: [Website - Student Management]
 *     description: Used after OTP verification to check if a student exists in the system.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 example: "student@gmail.com"
 *     responses:
 *       200:
 *         description: Student found successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 15
 *                     student_name:
 *                       type: string
 *                       example: "Rahul"
 *                     email:
 *                       type: string
 *                       example: "rahul@gmail.com"
 *                     mobile_no:
 *                       type: string
 *                       example: "9876543210"
 *                     batch_id:
 *                       type: integer
 *                       example: 5
 *                     branch_id:
 *                       type: integer
 *                       example: 2
 *       404:
 *         description: Student not found
 *       400:
 *         description: Email is required
 */
WebsiteStudentRouter.post("/find-by-email", webFindStudentByEmail);

/**
 * @swagger
 * /api/website/students/enroll:
 *   post:
 *     summary: Enroll an existing student into a batch
 *     tags: [Website - Student Management]
 *     description: Enrolls an already registered student into a selected batch.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_id
 *               - batch_id
 *               - branch_id
 *             properties:
 *               student_id:
 *                 type: integer
 *                 example: 15
 *               batch_id:
 *                 type: integer
 *                 example: 5
 *               branch_id:
 *                 type: integer
 *                 example: 2
 *     responses:
 *       200:
 *         description: Student enrolled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                   example: "Student enrolled successfully"
 *       400:
 *         description: Required fields missing or already enrolled
 *       404:
 *         description: Student not found
 */
WebsiteStudentRouter.post("/enroll", webEnrollStudent);

export default WebsiteStudentRouter;