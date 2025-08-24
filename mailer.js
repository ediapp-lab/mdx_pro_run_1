// mailer.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

/**
 * Send email confirmation code
 */
export function sendConfirmationEmail(to, code) {
  const mailOptions = {
    from: `"MDXX Pro" <${process.env.MAIL_USER}>`,
    to,
    subject: "MDXX Pro - Confirm your email",
    text: `Your confirmation code is: ${code}`,
    html: `<p>Welcome to <b>MDXX Pro</b>!</p>
           <p>Your confirmation code is:</p>
           <h2>${code}</h2>`,
  };

  transporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      console.error("❌ Email error:", err);
    } else {
      console.log("📧 Email sent:", info.response);
    }
  });
}
