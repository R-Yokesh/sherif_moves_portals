import express from "express";
import {
    createContact
} from "../../controllers/WebsiteController/contactusController.js";

const contactusRouter = express.Router();
/**
 * @swagger
 * /api/website/contact:
 *   post:
 *     summary: Submit Contact Form
 *     description: API to submit contact form details and send email notification to admin.
 *     tags:
 *       - Website
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - mobile
 *               - email
 *               - location
 *               - reason
 *             properties:
 *               name:
 *                 type: string
 *                 example: Yaswanth
 *               mobile:
 *                 type: string
 *                 example: "9876543210"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: yaswanth@gmail.com
 *               location:
 *                 type: string
 *                 example: chennai
 *               reason:
 *                 type: string
 *                 example: I would like to know more about your dance programs.
 *     responses:
 *       201:
 *         description: Contact request submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Contact request submitted successfully
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Required fields missing
 *       500:
 *         description: Internal server error
 */
contactusRouter.post("/contact", createContact);


export default contactusRouter;