const express = require('express');
const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ===== IN-MEMORY DB (replace with MongoDB/PostgreSQL in production) =====
const DB_FILE = path.join(__dirname, 'appointments.json');
let appointments = [];

function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) appointments = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch { appointments = []; }
}
function saveDB() {
  fs.writeFileSync(DB_FILE, JSON.stringify(appointments, null, 2));
}
loadDB();

// ===== EMAIL TRANSPORTER =====
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,  // Use Gmail App Password
  },
});

// ===== EMAIL TEMPLATES =====
function patientConfirmationEmail(appt) {
  return {
    from: `"Dr. Agila's Dental Clinic" <${process.env.EMAIL_USER}>`,
    to: appt.email,
    subject: `✅ Appointment Confirmed – ${appt.treatment}`,
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>
  body{font-family:'Segoe UI',sans-serif;background:#f5f5f5;margin:0;padding:0}
  .wrapper{max-width:560px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)}
  .header{background:#0a7c6e;color:#fff;padding:36px 40px;text-align:center}
  .header h1{margin:0;font-size:1.6rem}
  .header p{margin:6px 0 0;opacity:0.8;font-size:0.9rem}
  .body{padding:36px 40px}
  .ref-box{background:#e6f4f2;border-radius:10px;padding:14px 20px;margin-bottom:24px;text-align:center;font-size:0.85rem;color:#065a50;font-weight:600}
  .detail-row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f0f0f0;font-size:0.9rem}
  .detail-row:last-child{border:none}
  .label{color:#999;font-weight:500}
  .value{color:#1a1f1e;font-weight:600;text-align:right}
  .cta{margin:28px 0;text-align:center}
  .btn{display:inline-block;background:#0a7c6e;color:#fff;padding:14px 32px;border-radius:50px;font-weight:600;text-decoration:none;font-size:0.95rem}
  .whatsapp-box{background:#e8fdf2;border-radius:10px;padding:16px 20px;margin-top:20px;text-align:center}
  .whatsapp-box a{color:#0a7c6e;font-weight:600}
  .footer{background:#f9f9f9;padding:20px 40px;text-align:center;font-size:0.78rem;color:#999;border-top:1px solid #eee}
</style></head>
<body>
<div class="wrapper">
  <div class="header">
    <h1>🦷 Appointment Confirmed!</h1>
    <p>Dr. Agila's Dental Clinic · Gum & Laser Specialist</p>
  </div>
  <div class="body">
    <p>Dear <strong>${appt.name}</strong>,</p>
    <p>Your appointment has been successfully booked. We look forward to seeing you!</p>
    <div class="ref-box">Reference ID: ${appt.id.split('-')[0].toUpperCase()}</div>
    <div class="detail-row"><span class="label">Treatment</span><span class="value">${appt.treatment}</span></div>
    <div class="detail-row"><span class="label">Date</span><span class="value">${new Date(appt.date).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span></div>
    <div class="detail-row"><span class="label">Time</span><span class="value">${appt.time}</span></div>
    <div class="detail-row"><span class="label">Patient Type</span><span class="value">${appt.firstVisit==='yes'?'First Visit 🌟':'Returning Patient'}</span></div>
    <div class="detail-row"><span class="label">Clinic</span><span class="value">Dr. Agila's Dental Clinic</span></div>
    <div class="detail-row"><span class="label">Address</span><span class="value" style="max-width:280px">No 45, Renugambal Nagar, Kelambakkam, TN 603103</span></div>
    <div class="cta"><a href="https://maps.google.com/?q=Q6RF%2BJ5+Kelambakkam" class="btn">📍 Get Directions</a></div>
    <div class="whatsapp-box">
      Need to reschedule? <a href="https://wa.me/917845261103">WhatsApp us</a> or call <a href="tel:07845261103">078452 61103</a>
    </div>
    <p style="margin-top:24px;font-size:0.85rem;color:#666">Please arrive <strong>10 minutes early</strong> for your appointment. Bring any previous dental records if available.</p>
  </div>
  <div class="footer">© 2025 Dr. Agila's Dental Clinic · Kelambakkam, Tamil Nadu<br>078452 61103 · Open until 9 PM</div>
</div>
</body></html>`,
  };
}

function clinicNotificationEmail(appt) {
  return {
    from: `"Booking System" <${process.env.EMAIL_USER}>`,
    to: process.env.CLINIC_EMAIL || process.env.EMAIL_USER,
    subject: `🆕 New Appointment – ${appt.name} (${appt.treatment})`,
    html: `
<div style="font-family:sans-serif;max-width:500px;padding:24px;background:#fff;border-radius:12px;border:1px solid #e0e0e0">
  <h2 style="color:#0a7c6e;margin-bottom:16px">🦷 New Appointment Booked</h2>
  <table style="width:100%;border-collapse:collapse;font-size:0.9rem">
    <tr><td style="padding:8px 0;color:#999;width:140px">Patient Name</td><td><strong>${appt.name}</strong></td></tr>
    <tr><td style="padding:8px 0;color:#999">Phone</td><td>${appt.phone}</td></tr>
    <tr><td style="padding:8px 0;color:#999">Email</td><td>${appt.email}</td></tr>
    <tr><td style="padding:8px 0;color:#999">WhatsApp</td><td>${appt.whatsapp}</td></tr>
    <tr><td style="padding:8px 0;color:#999">Treatment</td><td><strong>${appt.treatment}</strong></td></tr>
    <tr><td style="padding:8px 0;color:#999">Date</td><td><strong>${appt.date}</strong></td></tr>
    <tr><td style="padding:8px 0;color:#999">Time</td><td><strong>${appt.time}</strong></td></tr>
    <tr><td style="padding:8px 0;color:#999">First Visit</td><td>${appt.firstVisit === 'yes' ? '✅ Yes' : 'Returning'}</td></tr>
    <tr><td style="padding:8px 0;color:#999">Notes</td><td>${appt.notes || '—'}</td></tr>
    <tr><td style="padding:8px 0;color:#999">Ref ID</td><td style="font-family:monospace">${appt.id}</td></tr>
  </table>
  <div style="margin-top:20px;padding:12px;background:#e6f4f2;border-radius:8px;font-size:0.82rem;color:#065a50">
    📅 Booked at ${new Date(appt.createdAt).toLocaleString('en-IN')}
  </div>
</div>`,
  };
}

function rescheduleEmail(appt) {
  return {
    from: `"Dr. Agila's Dental Clinic" <${process.env.EMAIL_USER}>`,
    to: appt.email,
    subject: `📅 Appointment Rescheduled – ${appt.treatment}`,
    html: `
<div style="font-family:sans-serif;max-width:540px;margin:auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e0e0e0">
  <div style="background:#c9973a;color:#fff;padding:32px 36px;text-align:center">
    <h2 style="margin:0">📅 Appointment Rescheduled</h2>
    <p style="margin:6px 0 0;opacity:0.85">Dr. Agila's Dental Clinic</p>
  </div>
  <div style="padding:32px 36px">
    <p>Dear <strong>${appt.name}</strong>,</p>
    <p>Your appointment has been rescheduled. Here are your updated details:</p>
    <div style="background:#fef3c7;border-radius:10px;padding:20px;margin:20px 0">
      <p style="margin:0 0 8px"><strong>Treatment:</strong> ${appt.treatment}</p>
      <p style="margin:0 0 8px"><strong>New Date:</strong> ${new Date(appt.date).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
      <p style="margin:0"><strong>New Time:</strong> ${appt.time}</p>
    </div>
    <p>If you have any questions, please call us at <strong>078452 61103</strong> or WhatsApp us.</p>
  </div>
</div>`,
  };
}

function cancellationEmail(appt) {
  return {
    from: `"Dr. Agila's Dental Clinic" <${process.env.EMAIL_USER}>`,
    to: appt.email,
    subject: `❌ Appointment Cancelled`,
    html: `
<div style="font-family:sans-serif;max-width:540px;margin:auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e0e0e0">
  <div style="background:#dc2626;color:#fff;padding:32px 36px;text-align:center">
    <h2 style="margin:0">Appointment Cancelled</h2>
    <p style="margin:6px 0 0;opacity:0.85">Dr. Agila's Dental Clinic</p>
  </div>
  <div style="padding:32px 36px">
    <p>Dear <strong>${appt.name}</strong>,</p>
    <p>Your appointment for <strong>${appt.treatment}</strong> on <strong>${appt.date}</strong> at <strong>${appt.time}</strong> has been cancelled.</p>
    <p>To rebook, visit our website or call <strong>078452 61103</strong>.</p>
    <p>We hope to see you soon!</p>
  </div>
</div>`,
  };
}

// ===== WHATSAPP VIA TWILIO (or fallback link) =====
async function sendWhatsAppMessage(phone, name, date, time, treatment) {
  // If you have Twilio configured:
  if (process.env.TWILIO_SID && process.env.TWILIO_TOKEN && process.env.TWILIO_WHATSAPP_FROM) {
    const twilio = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
    const cleanPhone = phone.replace(/\D/g, '');
    const to = `whatsapp:+91${cleanPhone}`;
    const body = `Hello ${name}! 🦷\n\nYour appointment at Dr. Agila's Dental Clinic is confirmed:\n📅 ${new Date(date).toLocaleDateString('en-IN', {day:'numeric',month:'long',year:'numeric'})}\n⏰ ${time}\n🔬 ${treatment}\n\n📍 No 45, Renugambal Nagar, Kelambakkam\n📞 078452 61103\n\nPlease arrive 10 mins early. See you soon! 😊`;
    await twilio.messages.create({ from: process.env.TWILIO_WHATSAPP_FROM, to, body });
    return true;
  }
  // Fallback: log the message (WhatsApp link opened from admin panel manually)
  console.log(`[WhatsApp] Would send to ${phone}: Appointment confirmed for ${name} on ${date} at ${time}`);
  return false;
}

// ===== ADMIN AUTH =====
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'dental@admin2025';
const tokens = new Set();

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !tokens.has(auth.replace('Bearer ', ''))) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// ===== ROUTES =====

// Book appointment
app.post('/api/appointments', async (req, res) => {
  try {
    const { name, phone, email, whatsapp, treatment, date, time, firstVisit, notes } = req.body;
    if (!name || !phone || !email || !treatment || !date || !time) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const appt = {
      id: uuidv4(),
      name, phone, email,
      whatsapp: whatsapp || phone,
      treatment, date, time,
      firstVisit: firstVisit || 'no',
      notes: notes || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    appointments.push(appt);
    saveDB();

    // Send emails (non-blocking)
    Promise.allSettled([
      transporter.sendMail(patientConfirmationEmail(appt)),
      transporter.sendMail(clinicNotificationEmail(appt)),
      sendWhatsAppMessage(appt.whatsapp, appt.name, appt.date, appt.time, appt.treatment),
    ]).then(results => {
      results.forEach((r, i) => {
        if (r.status === 'rejected') console.error(`Notification ${i} failed:`, r.reason?.message);
      });
    });

    res.json({ success: true, refId: appt.id.split('-')[0].toUpperCase(), appointmentId: appt.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Admin login
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    const token = uuidv4();
    tokens.add(token);
    res.json({ success: true, token });
  } else {
    res.status(401).json({ success: false, message: 'Wrong password' });
  }
});

// Get all appointments
app.get('/api/admin/appointments', authMiddleware, (req, res) => {
  res.json(appointments);
});

// Update status (confirm/cancel)
app.patch('/api/admin/appointments/:id', authMiddleware, async (req, res) => {
  const appt = appointments.find(a => a.id === req.params.id);
  if (!appt) return res.status(404).json({ success: false });
  const { status } = req.body;
  appt.status = status;
  saveDB();
  // Send cancellation email
  if (status === 'cancelled') {
    transporter.sendMail(cancellationEmail(appt)).catch(e => console.error('Cancel email failed:', e.message));
  }
  res.json({ success: true });
});

// Reschedule
app.patch('/api/admin/appointments/:id/reschedule', authMiddleware, async (req, res) => {
  const appt = appointments.find(a => a.id === req.params.id);
  if (!appt) return res.status(404).json({ success: false });
  const { date, time } = req.body;
  appt.date = date;
  appt.time = time;
  appt.status = 'confirmed';
  saveDB();
  // Notify patient
  Promise.allSettled([
    transporter.sendMail(rescheduleEmail(appt)),
    sendWhatsAppMessage(appt.whatsapp, appt.name, appt.date, appt.time, appt.treatment),
  ]).catch(e => console.error('Reschedule notification failed:', e.message));
  res.json({ success: true });
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🦷 Dr. Agila's Dental Clinic server running on http://localhost:${PORT}`);
  console.log(`📧 Email: ${process.env.EMAIL_USER || '(not configured)'}`);
  console.log(`🔑 Admin password: ${ADMIN_PASSWORD}\n`);
});
