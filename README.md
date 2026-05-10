# 🌍 AtmosTrack: AI Atmospheric Intelligence Platform

![AtmosTrack Banner](https://img.shields.io/badge/Status-Active-brightgreen) ![React](https://img.shields.io/badge/Frontend-React%2018-blue) ![Node.js](https://img.shields.io/badge/Backend-Node.js%20%26%20Express-success) ![MongoDB](https://img.shields.io/badge/Database-MongoDB-yellowgreen) ![License](https://img.shields.io/badge/License-MIT-blueviolet)

AtmosTrack is a sophisticated, enterprise-grade climate analytics platform designed to provide real-time meteorological data, predictive risk analysis, and actionable AI insights. Built for researchers, meteorologists, and everyday users, the platform offers a stunning dark-mode interface and an array of powerful atmospheric intelligence tools.

---

## ✨ Core Features

*   **⚡ Real-Time Atmospheric Dashboard:** Instant access to temperature, humidity, wind patterns, AQI, and UV index.
*   **🧠 AI Insights Engine:** Powered by Google Gemini, generating natural language summaries and actionable advice based on complex climate data.
*   **⚠️ Smart Alert System:** Configurable threshold-based alerts (Heatwave, Rain, Dust, etc.) that instantly notify users via email using Resend.
*   **📊 Comparative Analytics:** Compare historical and current weather data across multiple cities head-to-head using beautiful interactive charts.
*   **🗺️ Geospatial Observatory:** Interactive, dynamic maps powered by Leaflet to visualize localized weather events.
*   **🧪 Research Lab:** Dedicated modules for deep-dive statistical analysis and customized climate reporting.
*   **🔒 Secure Authentication:** User accounts, preferences, and subscriptions are safely managed via Firebase.

---

## 🛠️ Technology Stack

### Frontend Architecture
*   **Core:** React 18 powered by Vite for lightning-fast HMR.
*   **Styling:** Tailwind CSS with a custom-built, premium Dark Mode design system.
*   **Animations:** Framer Motion for buttery-smooth micro-interactions and page transitions.
*   **Data Visualization:** Recharts & Chart.js for rendering beautiful, interactive graphs.
*   **Mapping:** React-Leaflet for geospatial integrations.

### Backend Infrastructure
*   **Server:** Node.js running an Express.js REST API.
*   **Database:** MongoDB & Mongoose for robust data modeling and user preference storage.
*   **Authentication:** Firebase Auth & Firebase Admin SDK.
*   **Communication:** Resend API for instant email delivery.
*   **Task Scheduling:** Node-cron for background threshold monitoring and alert dispatching.

---

## 🚀 Getting Started

Follow these instructions to set up the project locally on your machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18+) and [npm](https://npmjs.com/) installed.

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/AtmosTrack.git
cd AtmosTrack
```

### 2. Backend Setup
Navigate to the backend directory, install dependencies, and configure your environment.

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:
```env
PORT=8000
MONGODB_URI=your_mongodb_connection_string
OPENWEATHERMAP_API_KEY=your_openweathermap_api_key
RESEND_API_KEY=your_resend_api_key
CORS_ORIGINS=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal window, navigate to the frontend directory, install dependencies, and configure the environment.

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:8000
VITE_OPENWEATHERMAP_API_KEY=your_openweathermap_api_key
VITE_GEMINI_API_KEY=your_google_gemini_api_key
```
*(Note: Firebase keys are handled directly within `src/firebase.js` in this configuration.)*

Start the frontend development server:
```bash
npm run dev
```

### 4. View the App
Open your browser and navigate to `http://localhost:5173` (or the port provided by Vite) to explore AtmosTrack!

---

## 📁 Project Structure

```text
AtmosTrack/
│
├── backend/                  # Express API Server
│   ├── src/
│   │   ├── config/           # Database & Auth Configurations
│   │   ├── models/           # Mongoose Data Schemas
│   │   ├── routes/           # RESTful API Endpoints
│   │   ├── services/         # Email, AI, and Weather Logic
│   │   └── utils/            # Schedulers and Helpers
│   ├── .env                  # Backend Secrets
│   └── index.js              # Server Entry Point
│
└── frontend/                 # React UI Application
    ├── src/
    │   ├── components/       # Reusable UI Elements & Widgets
    │   ├── context/          # Global State (Auth, Weather)
    │   ├── layouts/          # Dashboard Wrappers
    │   ├── pages/            # Main Route Views (Dashboard, Alerts, etc.)
    │   ├── index.css         # Tailwind & Global Styles
    │   └── firebase.js       # Firebase Client Config
    └── .env                  # Frontend Secrets
```

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/yourusername/AtmosTrack/issues) if you want to contribute.

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

---
*Built with ❤️ for a sustainable, climate-aware future.*
