import ContactModel from "../../models/WebsiteModels/ContactusModel.js";
import { sendEmail } from "../../utils/sendMail.js";
import { contactEmailTemplate } from "../../templates/contactEmailTemplate.js";

export const createContact = async (req, res) => {
  try {

    const { name, mobile, email, location, reason } = req.body;

    if (!name || !mobile || !email || !location) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing"
      });
    }

    const data = {
      name,
      mobile_number: mobile,
      email,
      location,
      reason
    };

    // Save to DB
    await ContactModel.createContact(data);

    console.log(`[${new Date().toLocaleString()}] Contact request saved for ${email}`);

    // Prepare email template
    const emailHtml = contactEmailTemplate(data);
    // Send email
    const emailStatus = await sendEmail(
        process.env.ADMIN_EMAIL,
      "New Contact Request - Sherif Moves",
      emailHtml
    );

    if (emailStatus) {
      console.log(`[${new Date().toLocaleString()}] Email sent successfully`);
    } else {
      console.log(`[${new Date().toLocaleString()}] Email sending failed`);
    }

    res.status(201).json({
      success: true,
      message: "Contact request submitted successfully"
    });

  } catch (error) {

    console.error(`[${new Date().toLocaleString()}] Error in contact API`);
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};