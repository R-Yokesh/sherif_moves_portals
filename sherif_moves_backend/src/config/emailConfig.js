 
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { studentWelcomeTemplate } from "../templates/studentWelcomeTemplate.js";
import { tutorWelcomeTemplate } from '../templates/tutorWelcomeTemplate.js';
import { emailOtpTemplate } from '../templates/emailOtpTemplate.js';
 
dotenv.config();
 
 
 
// const transporter = nodemailer.createTransport({
//    host: "smtpout.secureserver.net",
//   port: 465,
//   secure: true,
//   auth: {
//     user: process.env.USER_EMAIL,
//     pass: process.env.USER_EMAIL_PASS
//   },
//     tls: {
//     rejectUnauthorized: false,  
//   },
// });

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",   
  port: 465,
  secure: true,         
  auth: {
    user: process.env.USER_EMAIL,
    pass: process.env.USER_EMAIL_PASS, // App Password
  },
});


export const sendStudentWelcomeEmail = async ({ email, name, password }) => {
  console.log("📧 Sending welcome mail to:", email);

  if (!email) {
    throw new Error("Recipient email is missing");
  }

  // Ensure studentWelcomeTemplate is imported or defined above
  const html = studentWelcomeTemplate({ name, email, password });

  const mailOptions = {
    from: `"Student Management" <${process.env.USER_EMAIL}>`,
    to: email,
    subject: "Welcome! Your Login Credentials",
    html,
  };

  return transporter.sendMail(mailOptions);
};
 
 export const sendTutorWelcomeEmail = async ({ email, name, password }) => {
  console.log("📧 Sending tutor welcome mail to:", email);

  // Use the new HTML template
  const html = tutorWelcomeTemplate({ name, email, password });

  const mailOptions = {
    from: `"Portal Management" <${process.env.USER_EMAIL}>`,
    to: email,
    subject: "Welcome! Your Tutor Account Credentials",
    html,
  };

  return transporter.sendMail(mailOptions);
};

export const sendEmailOTP = async ({ email, name, otp }) => {

  if (!email) {
    throw new Error("Recipient email is missing");
  }

  const html = emailOtpTemplate({ name, otp });

  const mailOptions = {
    from: `"Student Management" <${process.env.USER_EMAIL}>`,
    to: email,
    subject: "Your OTP Verification Code",
    html,
  };

  return transporter.sendMail(mailOptions);
};