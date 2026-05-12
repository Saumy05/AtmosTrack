# 🌍 AtmosTrack: Atmospheric Monitoring & Systems Engineering Platform

![AtmosTrack Banner](banner.png)

## 📸 System Overview

| Monitoring Dashboard | ML Risk Engine | Asynchronous Alerts |
| :---: | :---: | :---: |
| ![Dashboard](screenshots/dashboard.png) | ![Risk Engine](screenshots/predictions.png) | ![Alerts](screenshots/alerts_panel.png) |

| Voice Interface (VIVA) | Geospatial Observatory | Mobile PWA Implementation |
| :---: | :---: | :---: |
| ![Voice Assistant](screenshots/voice_assistant.png) | ![Map View](screenshots/map.png) | ![Mobile PWA](screenshots/mobile_pwa.png) |

[![Status](https://img.shields.io/badge/Status-Production--Ready-blue.svg)](https://github.com/Saumy05/AtmosTrack-main)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/Frontend-React_18-61DAFB.svg)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248.svg)](https://www.mongodb.com/)
[![PWA](https://img.shields.io/badge/PWA-Service_Workers-FF6B6B.svg)](https://web.dev/progressive-web-apps/)

**AtmosTrack** is a high-performance atmospheric monitoring platform engineered with a focus on real-time data processing pipelines and backend system integration. Designed for a **B.Tech Final Year Thesis**, the platform demonstrates full-stack proficiency through modular REST APIs, asynchronous background services, and a robust geospatial data architecture.

---

## 🏗️ System Architecture & Design
The platform is built on a modern **MERN stack** with a focus on system reliability and data integrity:
- **Modular REST API**: Structured Express.js backend with clean separation of concerns across routes, services, and controllers.
- **Asynchronous Task Scheduling**: Utilizes `Node-Cron` for background atmospheric scanning and threshold-based trigger management.
- **Geospatial Data Pipeline**: Integrated OpenWeatherMap Tile API with Leaflet.js for high-fidelity interactive map layers.
- **PWA Infrastructure**: Implements Service Workers and a Web Manifest for native-grade mobile deployment and offline resilience.
- **State Management**: Centralized React Context API for synchronized real-time data flow across the "Monitoring Dashboard" and "Research Lab".

---

## 🚀 Backend & Systems Engineering

### ⚡ Real-Time Data Processing
*   **Polling Orchestration**: Optimized client-side polling with configurable intervals to maintain data freshness without API rate-limit saturation.
*   **Data Normalization**: Backend middleware that transforms heterogeneous API responses into standardized JSON schemas for consistent UI rendering.

### ⚠️ Automated Event Engine
*   **Threshold Monitoring**: Backend services that evaluate atmospheric variables (AQI, Temp, Wind) against safety-critical thresholds.
*   **SMTP Service Integration**: Automated, asynchronous email notifications powered by **Nodemailer** for critical environmental alerts.

### 🎙️ Voice Processing Pipeline (VIVA)
*   **Command Interpretation**: A custom-built voice command engine mapping bilingual (English/Hindi) speech inputs to system navigation and API queries.
*   **Low-Latency Synthesis**: Optimized Speech-to-Text and Text-to-Speech integration for seamless user-system interaction.

### 🔬 Analytics & Forensics Lab
*   **Statistical Modeling Engine**: Implements algorithmic forecasting using historical data snapshots to predict atmospheric trends.
*   **Automated Report Generation**: Systems-oriented reporting engine that generates branded PDF summaries with unique metadata IDs and QR validation.

---

## 🛠️ Technology Stack

| Layer | Technology | Engineering Focus |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, Framer Motion | Component Lifecycle & Responsive Design |
| **Backend** | Node.js, Express.js | REST API & Service Architecture |
| **Database** | MongoDB Atlas | Document Persistence & Aggregation Pipelines |
| **Authentication** | Firebase (OAuth 2.0) | Secure Identity Management |
| **Messaging** | Nodemailer / Gmail SMTP | Asynchronous Notification Workflows |
| **PWA** | Vite-PWA-Plugin | Offline Capabilities & Installability |
| **Geospatial** | Leaflet.js | GIS Data Visualization |

---

## 📦 Installation & Deployment

### 1. Backend Service
```bash
cd backend
npm install
# Set environment variables: MONGODB_URI, EMAIL_USER, OPENWEATHERMAP_API_KEY
npm run dev
```

### 2. Frontend Application
```bash
cd frontend
npm install
# Set environment variables: VITE_API_URL, VITE_FIREBASE_CONFIG
npm run dev
```

---

## 👨‍💻 Author
**Saumya Tiwari**
*2026 B.Tech Final Year*
*Specialization in Full-Stack Engineering & Cloud Systems*

---
*© 2026 AtmosTrack Engineering. Focused on scalable atmospheric monitoring and public safety systems.*
