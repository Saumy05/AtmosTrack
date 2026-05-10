# 🌍 AtmosTrack: AI-Powered Atmospheric Intelligence Platform

[![Status](https://img.shields.io/badge/Status-Production--Ready-blue.svg)](https://github.com/your-username/atmostrack)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/Frontend-React_18-61DAFB.svg)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248.svg)](https://www.mongodb.com/)
[![AI](https://img.shields.io/badge/AI-Google_Gemini-4285F4.svg)](https://ai.google.dev/)

**AtmosTrack** is a high-fidelity atmospheric intelligence and climate analytics platform designed to bridge the gap between raw meteorological data and actionable insights. Leveraging the **Google Gemini-1.5-Flash** engine, the platform provides predictive risk modeling, real-time threshold monitoring, and advanced geospatial visualizations for researchers and public safety enthusiasts.

---

## 🚀 Key Features

### 🎙️ Full-Stack Conversational AI
*   **Bimodal Voice Loop:** Integrated **Speech-to-Text (STT)** and **Text-to-Speech (TTS)** for a completely hands-free conversational experience.
*   **Bilingual Intelligence:** Native support for **English** and **Hindi**, including localized AI reasoning and vocal synthesis.

### 🔬 Climate Intelligence Lab
*   **Anomaly Detection:** Automated identification of atmospheric deviations based on regional seasonal norms across India.
*   **Historical Time Machine:** Comparative analysis of current conditions against 10-year seasonal averages.
*   **Branded PDF Export:** Generate high-fidelity research reports with institutional branding, unique Report IDs, and watermarks.

### 🗺️ Geospatial Observatory
*   **Dynamic Tile Overlays:** Real-time visualization of Wind, Precipitation, and Temperature heatmaps powered by OpenWeatherMap Tile API.
*   **Interactive Mapping:** Fully responsive, localized mapping using React-Leaflet with custom layer controls.

### 📱 Progressive Web App (PWA)
*   **Standalone Experience:** Native-app feel on mobile and desktop with offline caching and standalone installation capabilities.
*   **Cross-Platform:** Responsive UI/UX optimized for smartphones, tablets, and desktops.

### ⚠️ Intelligent Alert Engine
*   **Smart Thresholds:** Background monitoring of AQI, Temperature, and Wind limits with automated **SMTP (Nodemailer)** email dispatch.
*   **Real-time Insights:** AI-generated "Environmental Severity Scores" for instant safety assessment.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Framer Motion, Recharts, Lucide Icons |
| **Backend** | Node.js, Express.js, Node-Cron (Background Tasks) |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **AI / ML** | Google Gemini AI API |
| **Auth** | Firebase Authentication (Google OAuth & Email/Pass) |
| **Messaging** | Nodemailer (Gmail SMTP Integration) |
| **Styling** | Vanilla CSS3 (Custom Design System with "Pearl & Royal Blue" Theme) |

---

## 📦 Installation & Setup

### 1. Prerequisites
*   Node.js (v18+)
*   MongoDB Atlas Account
*   Google Gemini API Key
*   Firebase Project (Web Configuration)

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file:
```env
PORT=8000
MONGODB_URI=your_mongodb_uri
OPENWEATHERMAP_API_KEY=your_weather_key
GEMINI_API_KEY=your_gemini_key
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
FRONTEND_URL=http://localhost:5173
```
Start the server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```
Create a `.env` file:
```env
VITE_API_URL=http://localhost:8000
VITE_OPENWEATHERMAP_API_KEY=your_weather_key
VITE_GEMINI_API_KEY=your_gemini_key
```
Start the development server:
```bash
npm run dev
```

---

## 📁 Architecture
```text
AtmosTrack/
├── backend/                  # Intelligence Engine & API
│   ├── src/
│   │   ├── services/         # AI Logic, Email Service, Data Fetchers
│   │   ├── routes/           # REST Endpoints
│   │   └── utils/            # Background Schedulers (Cron)
└── frontend/                 # Client Application (SPA)
    ├── src/
    │   ├── context/          # State Management (Theme, Auth, Weather)
    │   ├── pages/            # Research Lab, Dashboard, Analytics
    │   ├── components/       # Reusable UI Widgets & Voice Modules
    │   └── utils/            # i18n Translations & Helpers
```

---

## 📜 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author
**Saumya Tiwari**
*2026 B.Tech Final Year*
*Full-Stack & AI Developer*

---
*© 2026 AtmosTrack India. Built for professional climate monitoring.*
