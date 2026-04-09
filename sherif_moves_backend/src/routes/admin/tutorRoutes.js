import express from "express";
import { onboardTutor, getTutors, getTutorById, updateTutor, deleteTutor, getAvailableTutorsAll } from "../../controllers/admin/tutorController.js";
import { protect } from "../../middlewares/authMiddleware.js";

const TutorRouter = express.Router();

/**
 * @swagger
 * /api/admin/tutors/onboard:
 *   post:
 *     summary: Onboard tutor (Password is auto-generated and emailed)
 *     tags: [Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tutor_name
 *               - email
 *               - branch_id
 *             properties:
 *               tutor_name:
 *                 type: string
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 example: "john.tutor@example.com"
 *               contact_number:
 *                 type: string
 *                 example: "9876543210"
 *               branch_id:
 *                 type: integer
 *                 description: ID from master_branches
 *                 example: 2
 *               availability:
 *                 type: array
 *                 description: Array of tutor availability slots
 *                 items:
 *                   type: object
 *                   properties:
 *                     mode:
 *                       type: string
 *                       enum: [Online, Offline]
 *                       example: "Online"
 *                     availability_start_date:
 *                       type: string
 *                       format: date
 *                       example: "2026-02-01"
 *                     availability_end_date:
 *                       type: string
 *                       format: date
 *                       example: "2026-03-01"
 *                     day_name:
 *                       type: string
 *                       example: "Monday"
 *                     start_time:
 *                       type: string
 *                       example: "09:00"
 *                     end_time:
 *                       type: string
 *                       example: "11:00"
 *                     is_enabled:
 *                       type: boolean
 *                       example: true
 *     responses:
 *       201:
 *         description: Tutor onboarded successfully and credentials emailed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 action:
 *                   type: string
 *                   example: "Tutor Onboard"
 *                 message:
 *                   type: string
 *                   example: "Tutor onboarded successfully and credentials emailed."
 *                 data:
 *                   type: object
 *                   properties:
 *                     tutor_id:
 *                       type: integer
 *                       example: 5
 *       400:
 *         description: Required fields missing (tutor_name, email, or branch_id)
 *       401:
 *         description: Unauthorized - Bearer token missing or invalid
 *       500:
 *         description: Internal Server Error
 */
TutorRouter.post("/onboard", protect, onboardTutor);

/**
 * @swagger
 * /api/admin/tutors:
 *   get:
 *     summary: Get all tutors (all branches)
 *     tags: [Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all tutors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 action:
 *                   type: string
 *                   example: "Fetch Tutors"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       tutor_name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       contact_number:
 *                         type: string
 *                       branch_id:
 *                         type: integer
 *                       branch_name:
 *                         type: string
 *       401:
 *         description: Unauthorized - Bearer token missing or invalid
 *       500:
 *         description: Internal Server Error
 */
TutorRouter.get("/", protect, getTutors);


/**
 * @swagger
 * /api/admin/tutors/available:
 *   get:
 *     summary: Get all available tutors (for student booking - only active tutors)
 *     tags: [Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all tutors
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 action:
 *                   type: string
 *                   example: "Fetch Tutors"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       tutor_name:
 *                         type: string
 *                       email:
 *                         type: string
 *                       contact_number:
 *                         type: string
 *                       branch_id:
 *                         type: integer
 *                       branch_name:
 *                         type: string
 *       401:
 *         description: Unauthorized - Bearer token missing or invalid
 *       500:
 *         description: Internal Server Error
 */
TutorRouter.get("/available", getAvailableTutorsAll);

/**
 * @swagger
 * /api/admin/tutors/{id}:
 *   put:
 *     summary: Update tutor details (name, contact, email)
 *     tags: [Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Tutor ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tutor_name:
 *                 type: string
 *                 example: "John Doe"
 *               contact_number:
 *                 type: string
 *                 example: "9876543210"
 *               email:
 *                 type: string
 *                 example: "john@example.com"
 *     responses:
 *       200:
 *         description: Tutor updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 action:
 *                   type: string
 *                   example: "Update Tutor"
 *                 message:
 *                   type: string
 *                   example: "Tutor updated successfully"
 *       400:
 *         description: Email already in use or tutor ID missing
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tutor not found
 *       500:
 *         description: Internal Server Error
 */
TutorRouter.put("/:id", protect, updateTutor);

/**
 * @swagger
 * /api/admin/tutors/{id}:
 *   get:
 *     summary: Get tutor by ID
 *     tags: [Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Tutor ID
 *     responses:
 *       200:
 *         description: Tutor details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 action:
 *                   type: string
 *                   example: "Fetch Tutor"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     tutor_name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     contact_number:
 *                       type: string
 *                     branch_id:
 *                       type: integer
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tutor not found
 *       500:
 *         description: Internal Server Error
 */
TutorRouter.get("/:id", protect, getTutorById);

/**
 * @swagger
 * /api/admin/tutors/{id}:
 *   delete:
 *     summary: Delete tutor (soft delete)
 *     tags: [Tutor Management]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Tutor ID
 *     responses:
 *       200:
 *         description: Tutor deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 action:
 *                   type: string
 *                   example: "Delete Tutor"
 *                 message:
 *                   type: string
 *                   example: "Tutor deleted successfully"
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tutor not found
 *       500:
 *         description: Internal Server Error
 */
TutorRouter.delete("/:id", protect, deleteTutor);

export default TutorRouter;