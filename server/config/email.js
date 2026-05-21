const nodemailer = require('nodemailer');

const createTransport = () => {
  if (process.env.NODE_ENV === 'test') {
    return {
      sendMail: async () => ({ messageId: 'test-message-id' }),
    };
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransport();

  const mailOptions = {
    from: `"${process.env.FROM_NAME || 'SaaS Kit'}" <${process.env.FROM_EMAIL}>`,
    to,
    subject,
    html,
    text,
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
};

const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to SaaS Starter Kit!',
    html: `
      <h1>Welcome, ${name}!</h1>
      <p>Thanks for signing up. We're excited to have you on board.</p>
      <p>Get started by exploring your dashboard.</p>
    `,
  }),
  resetPassword: (name, resetUrl) => ({
    subject: 'Password Reset Request',
    html: `
      <h1>Password Reset</h1>
      <p>Hi ${name},</p>
      <p>You requested a password reset. Click the link below to reset your password:</p>
      <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#4F46E5;color:#fff;text-decoration:none;border-radius:6px;">Reset Password</a>
      <p>This link expires in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `,
  }),
  emailVerification: (name, verifyUrl) => ({
    subject: 'Verify Your Email',
    html: `
      <h1>Verify Your Email</h1>
      <p>Hi ${name},</p>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${verifyUrl}" style="display:inline-block;padding:12px 24px;background:#4F46E5;color:#fff;text-decoration:none;border-radius:6px;">Verify Email</a>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
