import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';

dotenv.config();
const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://portfolio-liart-pi-72.vercel.app',
];

const vercelPreviewPattern = /^https:\/\/portfolio-[a-z0-9-]+-bens-projects-c05f07fd\.vercel\.app$/;

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || vercelPreviewPattern.test(origin)) {
      return callback(null, true);
    }
    callback(null, false);
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(express.json({ limit: '10kb' }));

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 100, trim: true },
  email: { type: String, required: true, maxlength: 254, trim: true, lowercase: true },
  subject: { type: String, required: true, maxlength: 150, trim: true },
  message: { type: String, required: true, maxlength: 5000, trim: true },
  emailNotificationStatus: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
}, { timestamps: true });

const ContactMessage = mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactMessageSchema);

function createMailTransporter() {
  const { EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_USER || !EMAIL_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    connectionTimeout: 10000,
    socketTimeout: 15000,
  });
}

app.get('/api/health', (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    service: 'portfolio-contact',
    database: databaseConnected ? 'connected' : 'disconnected',
  });
});

app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body ?? {};
  const fields = { name, email, subject, message };
  const limits = { name: 100, email: 254, subject: 150, message: 5000 };

  for (const [field, maxLength] of Object.entries(limits)) {
    if (typeof fields[field] !== 'string' || fields[field].trim().length > maxLength) {
      return res.status(400).json({
        success: false,
        error: `Please provide a valid ${field} (maximum ${maxLength} characters).`,
      });
    }
  }

  if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
    return res.status(400).json({
      success: false,
      error: 'Name, email, subject, and message are required.',
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid email address.',
    });
  }

  const safeName = name.trim();
  const safeEmail = email.trim();
  const safeSubject = subject.trim();
  const safeMessage = message.trim();
  let savedMessage;

  try {
    savedMessage = await ContactMessage.create({
      name: safeName,
      email: safeEmail,
      subject: safeSubject,
      message: safeMessage,
    });
  } catch (error) {
    console.error('Contact message could not be saved to MongoDB:', error.message);
    return res.status(503).json({
      success: false,
      error: 'Unable to save your message right now. Please try again later.',
    });
  }

  const { EMAIL_USER, CONTACT_TO } = process.env;
  const recipient = CONTACT_TO || EMAIL_USER;
  const transporter = createMailTransporter();

  if (!transporter || !recipient) {
    console.error('Contact email skipped: EMAIL_USER, EMAIL_PASS, or CONTACT_TO is not configured.');
    await ContactMessage.updateOne(
      { _id: savedMessage._id },
      { $set: { emailNotificationStatus: 'failed' } },
    ).catch((statusError) => {
      console.error('Could not mark emailNotificationStatus as failed:', statusError.message);
    });

    return res.status(201).json({
      success: true,
      stored: true,
      emailSent: false,
      message: 'Message saved successfully.',
    });
  }

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact" <${EMAIL_USER}>`,
      to: recipient,
      replyTo: safeEmail,
      subject: `Portfolio: ${safeSubject}`,
      text: `From: ${safeName} <${safeEmail}>\n\n${safeMessage}`,
    });

    await ContactMessage.updateOne(
      { _id: savedMessage._id },
      { $set: { emailNotificationStatus: 'sent' } },
    ).catch((error) => {
      console.error('Email was sent, but notification status could not be updated:', error.message);
    });

    console.info('Portfolio contact email sent and message saved.');
    return res.status(201).json({
      success: true,
      stored: true,
      emailSent: true,
      message: 'Message sent successfully.',
    });
  } catch (error) {
    console.error('Contact email delivery failed:', error.message);
    await ContactMessage.updateOne(
      { _id: savedMessage._id },
      { $set: { emailNotificationStatus: 'failed' } },
    ).catch((statusError) => {
      console.error('Email failed and notification status could not be updated:', statusError.message);
    });

    return res.status(201).json({
      success: true,
      stored: true,
      emailSent: false,
      message: 'Message saved successfully.',
    });
  }
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API route not found.' });
});

const PORT = process.env.PORT || 10000;
const { MONGODB_URI } = process.env;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is required to start the contact service.');
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    app.listen(PORT, '0.0.0.0', () => {
      console.info(`Portfolio contact service listening on port ${PORT}; MongoDB connected.`);
    });
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    process.exitCode = 1;
  }
}