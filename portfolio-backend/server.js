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
  const {
    SMTP_HOST = 'smtp.gmail.com',
    SMTP_PORT = '465',
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM,
  } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    return null;
  }

  const port = Number(SMTP_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SMTP_PORT must be a valid port number.');
  }

  return {
    from: SMTP_FROM || SMTP_USER,
    transporter: nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: SMTP_SECURE === undefined ? port === 465 : SMTP_SECURE === 'true',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10000,
      socketTimeout: 15000,
    }),
  };
}

async function sendContactEmail({ recipient, name, email, subject, message }) {
  const { GMAIL_BRIDGE_URL, GMAIL_BRIDGE_SECRET } = process.env;

  if (GMAIL_BRIDGE_URL || GMAIL_BRIDGE_SECRET) {
    if (!GMAIL_BRIDGE_URL || !GMAIL_BRIDGE_SECRET) {
      throw new Error('Both GMAIL_BRIDGE_URL and GMAIL_BRIDGE_SECRET are required.');
    }

    const response = await fetch(GMAIL_BRIDGE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: GMAIL_BRIDGE_SECRET,
        recipient,
        name,
        email,
        subject,
        message,
      }),
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) {
      throw new Error(result.error || `Gmail bridge returned HTTP ${response.status}.`);
    }
    return;
  }

  const mail = createMailTransporter();
  if (!mail) {
    throw new Error('Configure the Gmail bridge or SMTP_USER and SMTP_PASS.');
  }

  await mail.transporter.sendMail({
    from: `"Portfolio Contact" <${mail.from}>`,
    to: recipient,
    replyTo: email,
    subject: `Portfolio: ${subject}`,
    text: `From: ${name} <${email}>\n\n${message}`,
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

  const { CONTACT_TO, SMTP_USER } = process.env;
  const recipient = CONTACT_TO || SMTP_USER;

  try {
    if (!recipient) {
      throw new Error('CONTACT_TO is required to deliver contact emails.');
    }

    await sendContactEmail({
      recipient,
      name: safeName,
      email: safeEmail,
      subject: safeSubject,
      message: safeMessage,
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