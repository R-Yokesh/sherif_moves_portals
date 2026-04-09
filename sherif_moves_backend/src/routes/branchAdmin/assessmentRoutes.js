import express from "express";
import { getAllAssessments, getSingleAssessment } from "../../controllers/BranchAdminController/branchAssessmentController.js";
import { protect } from "../../middlewares/authMiddleware.js";
import { branchScope } from "../../middlewares/branchScope.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Branch Admin Assessments
 *   description: Read-only assessment endpoints for Branch Admins
 */

/**
 * @swagger
 * /api/branches/assessments:
 *   get:
 *     summary: Get assessments created by admin (Branch Admin view)
 *     tags: [Branch Admin Assessments]
 *     security:
 *       - BearerAuth: []
 *     description: |
 *       Returns the list of assessments (including sections and questions)
 *       that were created by the main admin user(s). This endpoint is read-only
 *       and intended for Branch Admins to view centrally-created assessment content.
 *     responses:
 *       200:
 *         description: Array of assessments with sections and questions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       assessment_id:
 *                         type: integer
 *                       level:
 *                         type: string
 *                         nullable: true
 *                       title:
 *                         type: string
 *                       description:
 *                         type: string
 *                       no_of_questions:
 *                         type: integer
 *                       is_active:
 *                         type: integer
 *                       sections:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             section_id:
 *                               type: integer
 *                             section_name:
 *                               type: string
 *                             section_image:
 *                               type: string
 *                               nullable: true
 *                             section_active:
 *                               type: integer
 *                             questions:
 *                               type: array
 *                               items:
 *                                 type: object
 *                                 properties:
 *                                   question_id:
 *                                     type: integer
 *                                   question_text:
 *                                     type: string
 *                                   question_active:
 *                                     type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied - not a Branch Admin
 *       500:
 *         description: Internal server error
 */
router.get('/', protect, getAllAssessments);


/**
 * @swagger
 * /api/branches/assessments/{id}:
 *   get:
 *     summary: Get assessment by ID
 *     tags: [Branch Admin Assessments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 */
router.get('/:id', getSingleAssessment);

export default router;
