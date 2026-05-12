# 🌍 AtmosTrack: AI-Powered Atmospheric Intelligence Platform

![AtmosTrack Banner](banner.png)

[![Status](https://img.shields.io/badge/Status-Production--Ready-blue.svg)](https://github.com/Saumy05/AtmosTrack-main)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/Frontend-React_18-61DAFB.svg)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248.svg)](https://www.mongodb.com/)
[![AI](https://img.shields.io/badge/AI-Google_Gemini-4285F4.svg)](https://ai.google.dev/)

**AtmosTrack** is a high-fidelity atmospheric intelligence and climate analytics platform designed to bridge the gap between raw meteorological data and actionable insights. Engineered for the **B.Tech Final Year Viva**, it leverages the **Google Gemini-1.5-Flash** engine to provide predictive risk modeling, real-time threshold monitoring, and advanced geospatial visualizations.

---

## ✨ Premium UI/UX Experience
The platform features a **"Pearl & Royal Blue"** design system, focusing on a professional SaaS aesthetic:
- **Glassmorphic Interfaces**: Modern, semi-transparent elements with frosted-glass effects.
- **Bento-Grid Dashboard**: Optimized layout for high-density information display.
- **Dynamic Themes**: Integrated brightness and color accent customization for a personalized researcher experience.
- **Micro-Animations**: Smooth transitions powered by Framer Motion and TSParticles.

---

## 🚀 Key Modules

### 🎙️ Voice Intelligence (VIVA)
*   **Direct Conversational AI**: Integrated **Speech-to-Text (STT)** and **Text-to-Speech (TTS)** for hands-free intelligence gathering.
*   **Bilingual Reasoning**: Full support for **English** and **Hindi**, providing localized atmospheric insights and vocal feedback.

### 🔬 Atmospheric Research Lab
*   **Predictive Analytics**: AI-driven forecasting of air quality and climate shifts using neural reasoning.
*   **Anomaly Detection**: Automated identification of deviations from 10-year seasonal averages.
*   **High-Fidelity Reporting**: Generate branded PDF reports with unique Report IDs, QR codes, and institutional watermarks (PDF/Canvas integration).

### 🗺️ Geospatial Observatory
*   **Real-time Tile Overlays**: Interactive heatmaps for Precipitation, Temperature, and Wind using the OpenWeatherMap Tile API.
*   **Interactive Mapping**: Fluid geospatial navigation with React-Leaflet and custom layer controls.

### 📱 Enterprise PWA
*   **Native-Grade Experience**: Fully installable as a standalone app on Mobile and Desktop with offline caching capabilities.
*   **Adaptive Layout**: Fluid responsiveness across ultra-wide monitors, tablets, and smartphones.

### ⚠️ Smart Alert Engine
*   **Background Monitoring**: Node-Cron powered backend that tracks hazardous thresholds (AQI > 200, Temp > 45°C).
*   **Automated Notifications**: Real-time email alerts via **Nodemailer (Gmail SMTP)** for critical climate events.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Framer Motion, Recharts, Lucide Icons, TSParticles |
| **Backend** | Node.js, Express.js (Monolithic Architecture) |
| **Intelligence** | Google Gemini 1.5 Flash (Bimodal Vision & Text) |
| **Database** | MongoDB Atlas (Cloud Persistence) |
| **Auth** | Firebase Authentication (OAuth & Email Verification) |
| **Messaging** | Nodemailer (Enterprise SMTP Integration) |
| **Geospatial** | Leaflet.js & OpenWeatherMap API |

---

## 📦 Installation & Quick Start

### 1. Prerequisites
- Node.js v18+
- MongoDB Instance (Atlas or Local)
- Google Gemini API Key
- Firebase Configuration

### 2. Backend Setup
```bash
cd backend
npm install
# Configure your .env (see .env.example)
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
# Configure your .env (VITE_API_URL, VITE_GEMINI_KEY)
npm run dev
```

---

## 📁 Project Architecture
```text
AtmosTrack/
├── backend/                  # Intelligence Engine & API
│   ├── src/
│   │   ├── services/         # AI Logic, Email (Nodemailer), Weather Fetchers
│   │   ├── routes/           # RESTful API Endpoints
│   │   └── config/           # Database & Firebase Connections
└── frontend/                 # Client Application (React/Vite)
    ├── src/
    │   ├── pages/            # Dashboard, Lab, Alerts, Settings
    │   ├── components/       # VoiceAssistant, BentoGrid, Maps
    │   └── context/          # Global State (Auth, Theme, Climate)
```

---

## 👨‍💻 Author
**Saumya Tiwari**
*2026 B.Tech Final Year*
*Specialization in AI & Full-Stack Systems*

---
*© 2026 AtmosTrack Intelligence. Built for professional research and public safety.*
