const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

// Create transporter (use stub in tests)
const transporter = process.env.NODE_ENV === 'test'
  ? { sendMail: async () => ({ accepted: [process.env.EMAIL_FROM || 'test@example.com'] }) }
  : nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: Number(process.env.EMAIL_PORT) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

// Verify transporter
if (process.env.NODE_ENV !== 'test' && transporter.verify) {
  transporter.verify((error) => {
    if (error) {
      logger.error('Email transporter verification failed:', error);
    } else {
      logger.info('Email transporter is ready');
    }
  });
}

exports.sendStatusChangeEmail = async (toEmail, taskTitle, oldStatus, newStatus) => {
  try {
    const statusMap = {
      pending: 'Pending',
      in_progress: 'In Progress',
      done: 'Completed'
    };

    await transporter.sendMail({
      from: `"Task Manager" <${process.env.EMAIL_FROM || 'no-reply@taskmanager.com'}>`,
      to: toEmail,
      subject: `Task Status Updated: ${taskTitle}`,
      html: `
        <h2>Task Status Changed</h2>
        <p>Your task <strong>${taskTitle}</strong> status has been updated:</p>
        <p><strong>From:</strong> ${statusMap[oldStatus] || oldStatus}</p>
        <p><strong>To:</strong> ${statusMap[newStatus] || newStatus}</p>
        <p>Log in to your account to view the task.</p>
      `
    });
  } catch (err) {
    logger.error('Failed to send status change email:', err);
  }
};

exports.sendDueDateReminder = async (toEmail, taskTitle, dueDate) => {
  try {
    const formattedDate = new Date(dueDate).toLocaleString();
    
    await transporter.sendMail({
      from: `"Task Manager" <${process.env.EMAIL_FROM || 'no-reply@taskmanager.com'}>`,
      to: toEmail,
      subject: `Due Date Reminder: ${taskTitle}`,
      html: `
        <h2>Task Due Soon</h2>
        <p>Your task <strong>${taskTitle}</strong> is due on <strong>${formattedDate}</strong>.</p>
        <p>Log in to your account to view and complete the task.</p>
      `
    });
  } catch (err) {
    logger.error('Failed to send due date reminder:', err);
  }
};

exports.sendWelcomeEmail = async (toEmail, username) => {
  try {
    await transporter.sendMail({
      from: `"Task Manager" <${process.env.EMAIL_FROM || 'no-reply@taskmanager.com'}>`,
      to: toEmail,
      subject: 'Welcome to Task Manager',
      html: `
        <h2>Welcome, ${username}!</h2>
        <p>Your Task Manager account has been successfully created.</p>
        <p>Start organizing your tasks and boost your productivity today!</p>
      `
    });
  } catch (err) {
    logger.error('Failed to send welcome email:', err);
  }
};