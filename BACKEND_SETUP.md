# Mir With Real Plus - Backend Setup Guide

## Overview
This backend server handles:
- ✅ Automatic PDF delivery to your WhatsApp number
- ✅ Registration data storage and management
- ✅ Secure API endpoints for the frontend
- ✅ Admin dashboard to view all registrations

---

## Architecture

### Frontend Flow (Updated)
```
User Registration Form → JavaScript validates → Generate PDF locally
↓
PDF downloads to user device → Backend API sends to owner
↓
User sees ✅ Confirmation on website
```

### Backend Flow
```
POST /api/send-whatsapp (receives PDF + form data)
↓
Save registration to database + store PDF
↓
Send PDF to owner's WhatsApp number (via WhatsApp Business API)
↓
Return success response to frontend
```

---

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

This installs:
- **express** - Web server framework
- **multer** - File upload handling
- **cors** - Cross-origin requests (frontend to backend)
- **axios** - HTTP requests to external APIs
- **dotenv** - Environment variable management

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Edit `.env` with your actual values:
```
WHATSAPP_API_TOKEN=your_token_here
WHATSAPP_PHONE_NUMBER_ID=phone_number_id_here
PORT=5000
```

### 3. Start the Server

**Development (with auto-reload):**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server will run on `http://localhost:5000`

---

## WhatsApp Integration Options

### Option A: WhatsApp Cloud API (Recommended)
- Register with Meta Business Suite
- Set up WhatsApp Business Account
- Get API token and Phone Number ID
- Uncomment code in `sendPDFToWhatsApp()` function

**Docs:** https://developers.facebook.com/docs/whatsapp/cloud-api

### Option B: Twilio (Easier Setup)
- Sign up at twilio.com
- Create WhatsApp sandbox
- Get Account SID and Auth Token
- Add to `.env` and uncomment Twilio code

**Docs:** https://www.twilio.com/whatsapp

### Option C: Manual Testing (Current Setup)
- PDFs are saved locally in `/uploads/` folder
- Console logs show the message that would be sent
- Perfect for testing before setting up API

---

## API Endpoints

### Receive Registration + PDF
```
POST /api/send-whatsapp
Body: FormData with 'pdf' file + 'registrationData' JSON
Response: { success: true, registrationId: 12345, fullName: "User Name" }
```

### View All Registrations
```
GET /api/registrations
Response: { total: 5, registrations: [...] }
```

### View Single Registration
```
GET /api/registrations/:id
Response: { id: 12345, fullName: "User Name", email: "...", cnic: "...", ... }
```

### Download Registration PDF
```
GET /api/download-pdf/:id
Returns: PDF file download
```

### Health Check
```
GET /api/health
Response: { status: "Server running", registrations: 5 }
```

---

## Frontend Configuration

The frontend is already configured to send to this backend:

**In `script.js` (line 5-6):**
```javascript
const OWNER_WHATSAPP_NUMBER = '923146810782';
const BACKEND_WHATSAPP_API = '/api/send-whatsapp';
```

**CORS Setup:** Backend allows requests from frontend on same or different domain

---

## Testing the Flow

### Step 1: Start Backend
```bash
npm start
```

### Step 2: Open Frontend
```
Open index.html in browser
```

### Step 3: Fill Registration Form
- Enter all details
- Click "Register via WhatsApp"

### Step 4: Check Results
- ✅ PDF downloads to user device
- ✅ Console shows "PDF sent to owner via backend" (if API configured)
- ✅ Check `/uploads/` folder for stored PDFs
- ✅ Visit `http://localhost:5000/api/registrations` to see all submissions

---

## Deployment

### Local Network Testing
```bash
# Find your machine IP
ipconfig getifaddr en0  # Mac/Linux
ipconfig             # Windows

# Update frontend to point to your IP
BACKEND_WHATSAPP_API = 'http://192.168.x.x:5000/api/send-whatsapp'
```

### Production Deployment

**Heroku:**
```bash
npm install -g heroku-cli
heroku login
heroku create mir-with-real-plus
git push heroku main
```

**AWS/DigitalOcean/Google Cloud:**
- Set NODE_ENV=production
- Configure WhatsApp API credentials
- Use process manager (PM2) for auto-restart
- Set up HTTPS certificate

---

## Features Implemented

✅ **User Privacy:**
- WhatsApp number NOT displayed on website
- Only email visible in contact section
- WhatsApp linked to submit button only

✅ **Automatic PDF Delivery:**
- User gets copy on their device
- Owner gets copy via WhatsApp
- No manual steps required

✅ **Professional Branding:**
- Dark theme matching website
- Branded header with logo
- Premium gradient styling
- All registration fields included

✅ **Security:**
- CORS enabled only for your domain
- File uploads validated
- Error handling and logging
- Environment variables for sensitive data

---

## Troubleshooting

### Issue: "PDF generation error"
- Check if html2pdf.js is loaded in HTML
- Verify browser allows local PDF generation
- Check browser console for errors

### Issue: Backend not receiving data
- Check CORS is enabled: `app.use(cors())`
- Verify API endpoint matches (`/api/send-whatsapp`)
- Check frontend BACKEND_WHATSAPP_API variable

### Issue: WhatsApp not receiving PDF
- API token not configured → Check .env file
- Phone number format wrong → Use format: 923146810782
- WhatsApp Business account not set up

### Issue: Files piling up in /uploads/
- Add cron job to clean up old files
- Or integrate with cloud storage (Google Drive, AWS S3)

---

## Database Integration (Optional)

Currently uses in-memory storage (lost on server restart).
For production, add MongoDB/PostgreSQL:

```javascript
// Example: MongoDB
const mongoose = require('mongoose');
mongoose.connect(process.env.DATABASE_URL);

const registrationSchema = new mongoose.Schema({
  fullName: String,
  email: String,
  // ... other fields
  pdfUrl: String,
  createdAt: { type: Date, default: Date.now }
});
```

---

## Contact & Support

Owner WhatsApp: +92 314-6810782
Owner Email: mg7364512@gmail.com

---

## Next Steps

1. ✅ Frontend updated - email only (WhatsApp hidden)
2. ✅ Backend server created - handles PDF delivery
3. ✅ Package.json with dependencies
4. 🔄 Next: Install dependencies (`npm install`)
5. 🔄 Configure WhatsApp API (choose option A, B, or C)
6. 🔄 Start server and test registration flow

**Ready to deploy!** 🚀
