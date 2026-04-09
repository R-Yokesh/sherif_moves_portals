import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.USER_EMAIL,
    pass: process.env.USER_EMAIL_PASS
  }
});

export const sendEmail = async (to, subject, html) => {

  const currentTime = new Date().toLocaleString();

  try {

    console.log(`[${currentTime}] Email sending started -> ${to}`);

    const info = await transporter.sendMail({
      from: `"Sherif Moves Contact" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });

    return true;

  } catch (error) {

    console.error(
      `[${new Date().toLocaleString()}] Email sending failed -> ${to}`
    );

    console.error(error);

    return false;
  }
};