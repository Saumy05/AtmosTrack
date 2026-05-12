import { Suspense, useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { WeatherProvider, PageErrorBoundary } from "./context/WeatherContext";
import { AuthProvider } from "./context/AuthContext";
import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardPage from "./pages/DashboardPage";
import PredictionsPage from "./pages/PredictionsPage";
import ResearchLabPage from "./pages/ResearchLabPage";
import ComparisonPage from "./pages/ComparisonPage";
import HistoryPage from "./pages/HistoryPage";
import MapsPage from "./pages/MapsPage";
import ReportsPage from "./pages/ReportsPage";
import AlertsPage from "./pages/AlertsPage";
import SettingsPage from "./pages/SettingsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import WelcomeScreen from "./components/WelcomeScreen";

// Minimal loading fallback
function PageLoader() {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      height: "60vh", flexDirection: "column", gap: 16, color: "#64748b"
    }}>
      <div style={{
        width: 36, height: 36, border: "3px solid rgba(255,153,51,0.2)",
        borderTopColor: "#ff9933", borderRadius: "50%",
        animation: "spin 0.8s linear infinite"
      }} />
      <span style={{ fontSize: 13 }}>Loading module…</span>
    </div>
  );
}

// Helper: wraps every page with an error boundary
function SafePage({ children }) {
  return (
    <PageErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        {children}
      </Suspense>
    </PageErrorBoundary>
  );
}

function AppContent() {
  const [showWelcome, setShowWelcome] = useState(() => {
    // Show welcome screen once per session
    return !sessionStorage.getItem("at_welcome_shown");
  });

  const handleWelcomeComplete = () => {
    setShowWelcome(false);
    sessionStorage.setItem("at_welcome_shown", "true");
  };

  if (showWelcome) {
    return <WelcomeScreen onComplete={handleWelcomeComplete} />;
  }

  return (
    <Routes>
      {/* Auth pages (no sidebar) */}
      <Route path="/login" element={<SafePage><LoginPage /></SafePage>} />
      <Route path="/register" element={<SafePage><RegisterPage /></SafePage>} />

      {/* Main app with sidebar layout */}
      <Route
        path="/*"
        element={
          <AppLayout>
            <Routes>
              {/* Public Core Features (Freemium) */}
              <Route path="/dashboard" element={<SafePage><DashboardPage /></SafePage>} />
              <Route path="/predictions" element={<SafePage><PredictionsPage /></SafePage>} />
              <Route path="/prediction" element={<Navigate to="/predictions" replace />} />
              <Route path="/comparison" element={<SafePage><ComparisonPage /></SafePage>} />
              <Route path="/maps" element={<SafePage><MapsPage /></SafePage>} />
              <Route path="/alerts" element={<SafePage><AlertsPage /></SafePage>} />
              <Route path="/settings" element={<SafePage><SettingsPage /></SafePage>} />

              {/* Premium Research Features (Protected) */}
              <Route path="/research-lab" element={<ProtectedRoute><SafePage><ResearchLabPage /></SafePage></ProtectedRoute>} />
              <Route path="/history" element={<ProtectedRoute><SafePage><HistoryPage /></SafePage></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute><SafePage><ReportsPage /></SafePage></ProtectedRoute>} />

              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AppLayout>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WeatherProvider>
        <AppContent />
        <Analytics />
      </WeatherProvider>
    </AuthProvider>
  );
}