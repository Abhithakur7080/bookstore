import nodemailer from "nodemailer";
import { serverConfig } from "../config";

const isMailConfigured = (): boolean =>
  Boolean(serverConfig.mailHost && serverConfig.mailUser && serverConfig.mailPass);

const getTransporter = () => {
  if (!isMailConfigured()) {
    throw new Error(
      "Email service is not configured. Set MAIL_HOST, MAIL_PORT, MAIL_USER, and MAIL_PASS in your .env file."
    );
  }

  return nodemailer.createTransport({
    host: serverConfig.mailHost,
    port: serverConfig.mailPort,
    secure: serverConfig.mailPort === 465, // true for 465, false for 587/STARTTLS
    auth: {
      user: serverConfig.mailUser,
      pass: serverConfig.mailPass,
    },
  });
};

export const sendMail = async ({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) => {
  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail({
      from: `Book Store <${serverConfig.mailUser}>`,
      to,
      subject,
      html,
    });

    console.log("📨 Email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("❌ Error sending email:", error);
    throw error;
  }
};

export { isMailConfigured };
