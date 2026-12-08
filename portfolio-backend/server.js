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

// Matches your Vercel preview URLs (e.g. portfolio-1wp60z9do-bens-projects-c05f07fd.vercel.app)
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
      return res.status(400).json