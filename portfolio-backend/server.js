import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();
const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://portfolio-liart-pi-72.vercel.app',
  'https://portfolio-git-main-bens-projects-c05f07fd.vercel.app'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Origin not allowed by CORS policy.'));
    }
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json({ limit: '10kb' }));

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 100, trim: true },
  email: { type: String, required: true, maxlength: 254, trim: true, lowercase: true },
  subject: { type: String, required: true, maxlength: 150, trim: true },
  message: { type: String, required: true, maxlength: 5000, trim: true },
  emailNotificationStatus: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
}, { timestamps: true });

const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);

const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[character]);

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
      return res.status(400).json({ success: false, error: `Please provide a valid ${field} (maximum ${maxLength} characters).` });
    }
  }

  if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
    return res.status(400).json({ success: false, error: 'Name, email, subject, and message are required.' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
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
    return res.status(503).json({ success: false, error: 'Unable to save your message right now. Please try again later.' });
  }

  try {
    const { RESEND_API_KEY, RESEND_FROM, CONTACT_TO = 'benasifiwe5@gmail.com' } = process.env;
    if (!RESEND_API_KEY || !RESEND_FROM) {
      throw new Error('Resend is not configured. Set RESEND_API_KEY and RESEND_FROM.');
    }

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        from: RESEND_FROM,
        to: [CONTACT_TO],
        reply_to: safeEmail,
        subject: `Portfolio contact: ${safeSubject}`,
        text: `Name: ${safeName}\nEmail: ${safeEmail}\n\nMessage:\n${safeMessage}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
            <h2>New portfolio contact</h2>
            <p><strong>Name:</strong> ${escapeHtml(safeName)}</p>
            <p><strong>Email:</strong> ${escapeHtml(safeEmail)}</p>
            <p><strong>Subject:</strong> ${escapeHtml(safeSubject)}</p>
            <p style="white-space: pre-line;">${escapeHtml(safeMessage)}</p>
          </div>
        `,
      }),
    });

    const responseText = await resendResponse.text();
    let resendResult;
    try {
      resendResult = JSON.parse(responseText);
    } catch {
      throw new Error(`Resend returned an invalid response (HTTP ${resendResponse.status}).`);
    }

    if (!resendResponse.ok) {
      const providerError = resendResult.message || resendResult.name || 'Unknown provider error';
      throw new Error(`Resend rejected the email (HTTP ${resendResponse.status}): ${providerError}`);
    }

    try {
      await ContactMessage.updateOne(
        { _id: savedMessage._id },
        { $set: { emailNotificationStatus: 'sent' } },
      );
    } catch (error) {
      console.error('Email was sent, but notification status could not be updated:', error.message);
    }
    console.info('Portfolio contact email sent and message saved.');
    return res.status(201).json({ success: true, message: 'Message sent successfully.' });
  } catch (error) {
    console.error('Contact email delivery failed:', error.message);
    try {
      await ContactMessage.updateOne(
        { _id: savedMessage._id },
        { $set: { emailNotificationStatus: 'failed' } },
      );
    } catch (statusError) {
      console.error('Email failed and notification status could not be updated:', statusError.message);
    }
    return res.status(502).json({
      success: false,
      stored: true,
      error: 'Your message was saved, but the email notification could not be sent. Please email me directly if you need a quick reply.',
    });
  }
});

// Fallback 404 Route handler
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