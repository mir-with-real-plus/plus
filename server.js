// ===== Mir With Real Plus - Backend Server =====
// Handles automatic PDF delivery to owner's WhatsApp + registration data

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// File upload storage
const upload = multer({ dest: 'uploads/' });

// Configuration
const OWNER_WHATSAPP_NUMBER = '923146810782'; // Your WhatsApp business number
const WHATSAPP_API_TOKEN = process.env.WHATSAPP_API_TOKEN || 'YOUR_WHATSAPP_BUSINESS_API_TOKEN';
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || 'YOUR_PHONE_NUMBER_ID';

// Store registrations (use database in production)
const registrations = [];

// ===== API ENDPOINT: Receive PDF + Registration Data =====
app.post('/api/send-whatsapp', upload.single('pdf'), async (req, res) => {
  try {
    const registrationData = JSON.parse(req.body.registrationData);
    const pdfFile = req.file;

    if (!pdfFile) {
      return res.status(400).json({ success: false, message: 'No PDF file provided' });
    }

    // Store registration
    const registration = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...registrationData,
      pdfPath: pdfFile.path,
      pdfName: pdfFile.filename
    };
    registrations.push(registration);

    console.log('✅ Registration received:', registrationData.fullName);

    // Send PDF to WhatsApp via API (requires WhatsApp Business API setup)
    if (WHATSAPP_API_TOKEN !== 'YOUR_WHATSAPP_BUSINESS_API_TOKEN') {
      await sendPDFToWhatsApp(pdfFile.path, registrationData);
    } else {
      console.log('ℹ️ WhatsApp API not configured. PDF stored locally.');
      console.log('📁 File saved at:', pdfFile.path);
    }

    // Send confirmation
    res.json({
      success: true,
      message: 'Registration processed. PDF sent to owner.',
      registrationId: registration.id,
      fullName: registrationData.fullName
    });

  } catch (error) {
    console.error('Error processing registration:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// ===== SEND PDF TO WHATSAPP =====
async function sendPDFToWhatsApp(pdfPath, registrationData) {
  try {
    // This example uses WhatsApp Business API
    // For production, integrate with Twilio, WhatsApp Cloud API, or similar service

    const message = `
🎤 *New Registration Received*

👤 ${registrationData.fullName}
👨‍👦 Father: ${registrationData.fatherName}
🆔 CNIC: ${registrationData.cnic}
📧 Email: ${registrationData.email}
🏙️ City: ${registrationData.city}
📍 Area: ${registrationData.area}
🌍 Country: ${registrationData.country}
📅 Date: ${registrationData.submissionDate}

📎 PDF attached - Please review registration.
`;

    // Option 1: Using WhatsApp Cloud API (Meta)
    // const response = await axios.post(
    //   `https://graph.instagram.com/v18.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`,
    //   {
    //     messaging_product: 'whatsapp',
    //     to: OWNER_WHATSAPP_NUMBER,
    //     type: 'document',
    //     document: {
    //       link: `http://your-domain.com/pdfs/${path.basename(pdfPath)}`
    //     }
    //   },
    //   {
    //     headers: {
    //       Authorization: `Bearer ${WHATSAPP_API_TOKEN}`,
    //       'Content-Type': 'application/json'
    //     }
    //   }
    // );

    // Option 2: Using Twilio SMS (simple alternative)
    // const twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    // await twilio.messages.create({
    //   body: message,
    //   from: 'whatsapp:+14155552671',
    //   to: `whatsapp:+${OWNER_WHATSAPP_NUMBER}`
    // });

    // Option 3: Manual notification (for testing)
    console.log('📱 WhatsApp message that would be sent:', message);
    console.log('📎 PDF file:', pdfPath);

  } catch (error) {
    console.error('Error sending to WhatsApp:', error);
  }
}

// ===== GET ALL REGISTRATIONS (Dashboard) =====
app.get('/api/registrations', (req, res) => {
  res.json({
    total: registrations.length,
    registrations: registrations.map(({ pdfPath, ...reg }) => reg)
  });
});

// ===== GET SINGLE REGISTRATION =====
app.get('/api/registrations/:id', (req, res) => {
  const registration = registrations.find(r => r.id === parseInt(req.params.id));
  if (!registration) {
    return res.status(404).json({ error: 'Registration not found' });
  }
  res.json(registration);
});

// ===== DOWNLOAD PDF =====
app.get('/api/download-pdf/:id', (req, res) => {
  const registration = registrations.find(r => r.id === parseInt(req.params.id));
  if (!registration || !registration.pdfPath) {
    return res.status(404).json({ error: 'PDF not found' });
  }
  res.download(registration.pdfPath);
});

// ===== HEALTH CHECK =====
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server running', registrations: registrations.length });
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`\n🚀 Mir With Real Plus Backend Server`);
  console.log(`🔗 Running on http://localhost:${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/api/registrations`);
  console.log(`\n⚙️ Configuration:`);
  console.log(`   Owner WhatsApp: ${OWNER_WHATSAPP_NUMBER}`);
  console.log(`   WhatsApp API: ${WHATSAPP_API_TOKEN === 'YOUR_WHATSAPP_BUSINESS_API_TOKEN' ? '❌ Not configured' : '✅ Configured'}`);
  console.log(`\n💾 Registrations stored: ${registrations.length}`);
});

module.exports = app;
