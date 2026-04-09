import express from 'express';
import {
  getAllAssessments,
  getSingleAssessment,
  createAssessment,
  updateAssessment,
  deleteAssessment,
  updateSection,
  deleteSection,
  updateQuestion,
  deleteQuestion,
  getAllLevels,
  getAllTitle
} from '../../controllers/admin/assessmentMasterController.js';

import upload from '../../middlewares/multer.js';

const AssessmentMasterRouter = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Assessment Management
 *     description: Manage assessments, sections, and questions
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Assessment:
 *       type: object
 *     properties:
 *         assessment_id: { type: integer }
 *         title: { type: string }
 *         description: { type: string }
 *         no_of_questions: { type: integer }
 *         levels: { type: string }
 *         is_active: { type: integer }
 *         sections:
 *           type: array
 *           items: { $ref: '#/components/schemas/Section' }
 *
 *     Section:
 *       type: object
 *       properties:
 *         section_id: { type: integer }
 *         section_name: { type: string }
 *         section_image: { type: string }
 *         is_active: { type: integer }
 *         questions:
 *           type: array
 *           items: { $ref: '#/components/schemas/Question' }
 *
 *     Question:
 *       type: object
 *       properties:
 *         question_id: { type: integer }
 *         question_text: { type: string }
 *         is_active: { type: integer }
 *
 *     CreateAssessmentInput:
 *       type: object
 *       required: [title]
 *       properties:
 *         title: { type: string, example: "Classical Dance Theory" }
 *         description: { type: string, example: "Final assessment" }
 *         no_of_questions: { type: integer, example: 1 }
 *         levels: { type: string, example: "Beginner" }
 *         sections:
 *           type: string
 *           description: JSON stringified array
 *           example: '[{"section_name":"Posture","is_active":1,"questions":[{"question_text":"What is the ideal posture?","is_active":1}]}]'
 *         section_image:
 *           type: array
 *           items: { type: string, format: binary }
 *
 *     UpdateAssessmentInput:
 *       type: object
 *       properties:
 *         title: { type: string }
 *         description: { type: string }
 *         no_of_questions: { type: integer }
 *         levels: { type: string }
 *         sections: { type: string }
 *         section_image:
 *           type: array
 *           items: { type: string, format: binary }
 */

/**
 * @swagger
 * /api/admin/assessments:
 *   get:
 *     summary: Get all active assessments
 *     tags: [Assessment Management]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Success }
 */
AssessmentMasterRouter.get('/', getAllAssessments);

/**
 * @swagger
 * /api/admin/assessments:
 *   post:
 *     summary: Create a new assessment
 *     tags: [Assessment Management]
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema: { $ref: '#/components/schemas/CreateAssessmentInput' }
 *     responses:
 *       201: { description: Created }
 */
AssessmentMasterRouter.post('/', upload.any(), createAssessment);

/**
 * @swagger
 * /api/admin/assessments/titles:
 *   get:
 *     summary: Get all assessment titles
 *     tags: [Assessment Management]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Success }
 */
AssessmentMasterRouter.get('/titles', getAllTitle);

/**
 * @swagger
 * /api/admin/assessments/levels:
 *   get:
 *     summary: Get distinct assessment levels
 *     tags: [Assessment Management]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: string
 */
AssessmentMasterRouter.get('/levels', getAllLevels);

/**
 * @swagger
 * /api/admin/assessments/{id}:
 *   get:
 *     summary: Get assessment by ID
 *     tags: [Assessment Management]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Success }
 */
AssessmentMasterRouter.get('/:id', getSingleAssessment);

/**
 * @swagger
 * /api/admin/assessments/{id}:
 *   put:
 *     summary: Update an assessment
 *     tags: [Assessment Management]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema: { $ref: '#/components/schemas/UpdateAssessmentInput' }
 *     responses:
 *       200: { description: Updated }
 */
AssessmentMasterRouter.put('/:id', upload.array('section_image'), updateAssessment);

/**
 * @swagger
 * /api/admin/assessments/{id}:
 *   delete:
 *     summary: Delete an assessment
 *     tags: [Assessment Management]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Deleted }
 */
AssessmentMasterRouter.delete('/:id', deleteAssessment);

/**
 * @swagger
 * /api/admin/assessments/sections/{id}:
 *   put:
 *     summary: Update a specific section
 *     tags: [Assessment Management]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               section_name: { type: string }
 *               section_image: { type: string, format: binary }
 *     responses:
 *       200: { description: Updated }
 */
AssessmentMasterRouter.put('/sections/:id', upload.single('section_image'), updateSection);

/**
 * @swagger
 * /api/admin/assessments/sections/{id}:
 *   delete:
 *     summary: Delete a section
 *     tags: [Assessment Management]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Deleted }
 */
AssessmentMasterRouter.delete('/sections/:id', deleteSection);

/**
 * @swagger
 * /api/admin/assessments/questions/{id}:
 *   put:
 *     summary: Update a specific question
 *     tags: [Assessment Management]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               question_text: { type: string }
 *     responses:
 *       200: { description: Updated }
 */
AssessmentMasterRouter.put('/questions/:id', updateQuestion);

/**
 * @swagger
 * /api/admin/assessments/questions/{id}:
 *   delete:
 *     summary: Delete a question
 *     tags: [Assessment Management]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Deleted }
 */
AssessmentMasterRouter.delete('/questions/:id', deleteQuestion);

export default AssessmentMasterRouter;