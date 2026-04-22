# 🦷 Dr. Agila's Dental Clinic – Website & Booking System

A complete dental clinic website with online appointment booking, email confirmations, WhatsApp notifications, and an admin dashboard.

---

## ✅ Features

- **Beautiful website** with services, about, reviews, contact sections
- **Online appointment booking** form with treatment selection & time slots
- **Email confirmation** sent to patient + clinic on every booking
- **WhatsApp notification** (manual link or automated via Twilio)
- **Admin dashboard** (password-protected) with:
  - View all appointments (filter by status)
  - Confirm / Cancel appointments
  - Reschedule with patient notification
  - One-click WhatsApp to patient
- **Responsive design** – works on mobile, tablet, desktop

---

## 🚀 Setup Instructions

### 1. Install dependencies
```bash
cd dental-clinic
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Then edit `.env` with your actual values:

| Variable | What to put |
|---|---|
| `EMAIL_USER` | Your Gmail address |
| `EMAIL_PASS` | Gmail App Password (see below) |
| `CLINIC_EMAIL` | Email to receive new booking alerts |
| `ADMIN_PASSWORD` | Your chosen admin panel password |

### 3. Get Gmail App Password
1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Select "Mail" + "Other (Custom name)"
3. Type "Dental Clinic" → Generate
4. Copy the 16-character password into `EMAIL_PASS`

> ⚠️ Make sure **2-Step Verification** is enabled on your Google account first.

### 4. Run the server
```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

Visit: **http://localhost:3000**

---

## 📱 WhatsApp Setup (Two Options)

### Option A – Manual (Free, works immediately)
- No setup needed
- In the admin panel, click **💬 WhatsApp** on any appointment
- It opens WhatsApp Web with a pre-filled message
- Just hit Send!

### Option B – Automated via Twilio (₹charges apply)
1. Sign up at [twilio.com](https://www.twilio.com)
2. Get a WhatsApp-enabled number
3. Add to `.env`:
   ```
   TWILIO_SID=ACxxxxxxxxxxxxxxx
   TWILIO_TOKEN=your_auth_token
   TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
   ```
4. Restart the server

---

## 🔐 Admin Panel

1. Click **⚙️ Admin** button (bottom-right of the website)
2. Enter your `ADMIN_PASSWORD` from `.env`
3. Manage all appointments from the dashboard

---

## 🌐 Deploying to Production

### Railway (Recommended – Free tier available)
```bash
npm install -g @railway/cli
railway login
railway init
railway up
```
Set environment variables in the Railway dashboard.

### Render
1. Push code to GitHub
2. Create new Web Service on [render.com](https://render.com)
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add all `.env` variables in the dashboard

### VPS (DigitalOcean / AWS)
```bash
npm install pm2 -g
pm2 start server.js --name dental-clinic
pm2 startup
pm2 save
```

---

## 📁 Project Structure

```
dental-clinic/
├── public/
│   ├── index.html          # Main website
│   ├── css/
│   │   └── style.css       # All styles
│   └── js/
│       └── main.js         # Frontend logic + admin panel
├── server.js               # Express backend + API routes
├── appointments.json       # Local database (auto-created)
├── package.json
├── .env.example
└── README.md
```

---

## 📞 Clinic Info
- **Dr. Agila's Dental Clinic** – Gum & Laser Specialist
- No 45, Renugambal Nagar, Kelambakkam, Tamil Nadu 603103
- 📞 078452 61103
- ⭐ 5.0 Rating · 86 Google Reviews
