import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useWeatherContext } from "../context/WeatherContext";
import { useTheme } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import {
  Bell, BellOff, Thermometer, Droplets, Wind, Eye,
  Sun, Activity, MapPin, Plus, X, Save, CheckCircle2, Lock, Clock, AlertTriangle, Info, Loader2
} from "lucide-react";

const ALERT_TYPES = [
  { key: "heatwave", icon: Thermometer, label: "Heatwave Alert", desc: "When feels-like temp exceeds 40°C", color: "#f97316", emoji: "🌡️" },
  { key: "aqi", icon: Activity, label: "AQI Danger Alert", desc: "When air quality index reaches Unhealthy", color: "#a855f7", emoji: "🏭" },
  { key: "dust", icon: Wind, label: "Dust Storm Warning", desc: "When wind speed + low humidity triggers dust risk", color: "#d97706", emoji: "💨" },
  { key: "rain", icon: Droplets, label: "Heavy Rainfall Alert", desc: "When precipitation probability exceeds 70%", color: "#38bdf8", emoji: "🌧️" },
  { key: "fog", icon: Eye, label: "Fog Visibility Alert", desc: "When visibility drops below 1 km", color: "#64748b", emoji: "🌫️" },
  { key: "uv", icon: Sun, label: "UV Risk Alert", desc: "When UV index exceeds 8 (Very High)", color: "#eab308", emoji: "☀️" },
];

const AQI_CATEGORIES = {
  1: "Good",
  2: "Fair",
  3: "Moderate",
  4: "Poor",
  5: "Very Poor"
};

const INDIAN_CITIES_LIST = [
  "Delhi", "Mumbai", "Bangalore", "Chennai", "Kolkata", "Hyderabad",
  "Pune", "Ahmedabad", "Jaipur", "Lucknow", "Chandigarh", "Bhopal",
  "Kochi", "Surat", "Nagpur", "Patna", "Bhubaneswar", "Visakhapatnam",
];

function AlertToggle({ alert, enabled, onToggle }) {
  const Icon = alert.icon;
  return (
    <motion.div
      className={`at-alert-toggle-card ${enabled ? "at-alert-enabled" : ""}`}
      style={{ "--alert-color": alert.color }}
      whileHover={{ scale: 1.01 }}
      layout
    >
      <div className="at-alert-card-left">
        <div className="at-alert-card-icon" style={{ background: `${alert.color}20`, color: alert.color }}>
          <Icon size={18} />
        </div>
        <div>
          <div className="at-alert-card-name">{alert.emoji} {alert.label}</div>
          <div className="at-alert-card-desc">{alert.desc}</div>
        </div>
      </div>
      <button
        className={`at-toggle-switch ${enabled ? "at-toggle-on" : ""}`}
        onClick={() => onToggle(alert.key)}
        aria-label={`Toggle ${alert.label}`}
        id={`alert-toggle-${alert.key}`}
      >
        <div className="at-toggle-thumb" />
      </button>
    </motion.div>
  );
}

function Toast({ message, type, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, x: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
      className={`toast-notification toast-${type}`}
      onClick={onClose}
    >
      <div className="toast-icon">
        {type === 'success' ? <CheckCircle2 size={18} /> : 
         type === 'error' ? <AlertTriangle size={18} /> : <Info size={18} />}
      </div>
      <div className="toast-content">{message}</div>
      <motion.div 
        className="toast-progress" 
        initial={{ width: "100%" }} 
        animate={{ width: "0%" }} 
        transition={{ duration: 4, ease: "linear" }}
      />
    </motion.div>
  );
}

export default function AlertsPage() {
  const { user } = useAuth() || {};
  const { selectedCity, currentWeather, aqiData } = useWeatherContext();
  const { isLightMode } = useTheme();
  const navigate = useNavigate();

  const [enabledAlerts, setEnabledAlerts] = useState({
    heatwave: true, aqi: true, dust: false,
    rain: true, fog: false, uv: false
  });
  const [monitoredCities, setMonitoredCities] = useState(["Delhi", "Mumbai"]);
  const [preferredTime, setPreferredTime] = useState("08:00");
  const [newCity, setNewCity] = useState("");
  const [saved, setSaved] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [sendingInstant, setSendingInstant] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  useEffect(() => {
    // Load from localStorage for persistence
    try {
      const storedAlerts = JSON.parse(localStorage.getItem("at_alert_prefs") || "{}");
      if (Object.keys(storedAlerts).length) setEnabledAlerts(storedAlerts);
      const storedCities = JSON.parse(localStorage.getItem("at_alert_cities") || "[]");
      if (storedCities.length) setMonitoredCities(storedCities);
      const storedTime = localStorage.getItem("at_alert_time");
      if (storedTime) setPreferredTime(storedTime);
    } catch {}
  }, []);

  const toggleAlert = (key) => {
    setEnabledAlerts(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const addCity = () => {
    if (newCity && !monitoredCities.includes(newCity)) {
      setMonitoredCities(prev => [...prev, newCity]);
      setNewCity("");
    }
  };

  const removeCity = (city) => {
    setMonitoredCities(prev => prev.filter(c => c !== city));
  };

  const savePreferences = async () => {
    localStorage.setItem("at_alert_prefs", JSON.stringify(enabledAlerts));
    localStorage.setItem("at_alert_cities", JSON.stringify(monitoredCities));
    localStorage.setItem("at_alert_time", preferredTime);
    
    if (user && user.email) {
      setSyncing(true);
      try {
        await fetch("http://localhost:8000/api/alerts/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email,
            cities: monitoredCities,
            alerts: enabledAlerts,
            preferred_time: preferredTime
          })
        });
      } catch (err) {
        console.error("Failed to sync alerts with server", err);
      }
      setSyncing(false);
    }
    
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const enabledCount = Object.values(enabledAlerts).filter(Boolean).length;

  return (
    <div className="at-page at-alerts-page">
      <div className="at-page-header">
        <div>
          <h1 className="at-page-title">
            <Bell size={22} className="at-title-icon" />
            Smart Alert System
          </h1>
          <p className="at-page-subtitle">
            Personalized atmospheric alert subscriptions · Real-time environmental notifications
          </p>
        </div>
        <div className="at-alert-summary-badge">
          <Bell size={13} />
          {enabledCount} Active Alerts
        </div>
      </div>

      {!user && (
        <motion.div
          className="at-alerts-login-notice"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Lock size={16} />
          <div>
            <strong>Sign in for Real-time Alerts</strong>
            <p>Create an account to receive personalized email and push notifications for atmospheric events. Alert preferences below are saved locally.</p>
          </div>
          <button className="at-alerts-login-btn" onClick={() => navigate("/login")}>
            Sign In
          </button>
        </motion.div>
      )}

      <div className="at-alerts-grid">
        {/* Alert Toggles */}
        <div className="at-alerts-section">
          <div className="at-section-header">
            <Bell size={16} />
            <span>Alert Types</span>
            <span className="at-section-badge">{enabledCount}/{ALERT_TYPES.length} Active</span>
          </div>
          <div className="at-alert-toggle-list">
            {ALERT_TYPES.map((alert) => (
              <AlertToggle
                key={alert.key}
                alert={alert}
                enabled={enabledAlerts[alert.key]}
                onToggle={toggleAlert}
              />
            ))}
          </div>
        </div>

        {/* City Monitor */}
        <div className="at-alerts-section">
          <div className="at-section-header">
            <MapPin size={16} />
            <span>Monitored Cities</span>
            <span className="at-section-badge">{monitoredCities.length} cities</span>
          </div>

          <div className="at-city-add-row">
            <select
              className="at-city-select"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              id="alert-city-select"
            >
              <option value="">Add a city…</option>
              {INDIAN_CITIES_LIST.filter(c => !monitoredCities.includes(c)).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button className="at-city-add-btn" onClick={addCity} disabled={!newCity}>
              <Plus size={14} /> Add
            </button>
          </div>

          <div className="at-monitored-cities">
            <AnimatePresence>
              {monitoredCities.map((city) => (
                <motion.div
                  key={city}
                  className={`at-monitored-city-tag ${selectedCity?.toLowerCase() === city.toLowerCase() ? "at-city-tag-active" : ""}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  layout
                >
                  <MapPin size={11} />
                  {city}
                  <button onClick={() => removeCity(city)} className="at-city-tag-remove">
                    <X size={10} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Alert History Timeline */}
          <div className="at-alert-history">
            <div className="at-section-header-sm">Recent Alert Events</div>
            {[
              { time: "2h ago", city: "Delhi", type: "AQI Danger", severity: "high", icon: "🏭" },
              { time: "6h ago", city: "Mumbai", type: "Heavy Rain", severity: "moderate", icon: "🌧️" },
              { time: "1d ago", city: "Delhi", type: "Heatwave", severity: "high", icon: "🌡️" },
              { time: "2d ago", city: "Jaipur", type: "Dust Storm", severity: "moderate", icon: "💨" },
            ].map((event, i) => (
              <div key={i} className={`at-alert-event at-alert-event-${event.severity}`}>
                <span className="at-alert-event-icon">{event.icon}</span>
                <div>
                  <div className="at-alert-event-type">{event.type}</div>
                  <div className="at-alert-event-meta">{event.city} · {event.time}</div>
                </div>
                <div className={`at-alert-event-badge at-alert-event-badge-${event.severity}`}>
                  {event.severity}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save Button & Time Pref */}
      <motion.div className="at-alerts-save-row" style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', marginTop: '32px' }}>
        <div className="at-alert-time-picker" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px', 
          background: isLightMode ? '#f8fafc' : 'rgba(255,255,255,0.03)', 
          padding: '12px 20px', 
          borderRadius: '16px', 
          border: `1px solid ${isLightMode ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255,255,255,0.08)'}`,
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Clock size={18} style={{ color: '#ff9933' }} />
            <span style={{ fontSize: '14px', fontWeight: '700', color: isLightMode ? '#0f172a' : '#e2e8f0' }}>Daily Intelligence Briefing:</span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <select 
              value={preferredTime} 
              onChange={(e) => setPreferredTime(e.target.value)}
              style={{ 
                background: isLightMode ? '#ffffff' : '#0f172a', 
                border: `1px solid ${isLightMode ? 'rgba(15, 23, 42, 0.1)' : 'rgba(255,255,255,0.1)'}`, 
                color: isLightMode ? '#0f172a' : 'white', 
                padding: '8px 16px', 
                borderRadius: '10px', 
                outline: 'none',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              {Array.from({length: 24}).map((_, i) => {
                const hour = i.toString().padStart(2, '0') + ":00";
                return <option key={hour} value={hour}>{hour}</option>
              })}
            </select>

            <button 
              onClick={async () => {
                await savePreferences();
                addToast(`Intelligence briefing scheduled for ${preferredTime} daily.`, "success");
              }}
              style={{
                background: 'linear-gradient(135deg, #ff9933, #ff5500)',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '12px',
                fontWeight: '800',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(255, 85, 0, 0.2)'
              }}
            >
              <Save size={14} />
              Save Schedule
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <button
            className={`at-alerts-save-btn ${saved ? "at-alerts-saved" : ""}`}
            onClick={savePreferences}
            disabled={syncing}
          >
            {saved ? <><CheckCircle2 size={15} /> Preferences Saved!</> : syncing ? "Syncing..." : <><Save size={15} /> Save Alert Preferences</>}
          </button>
          
          <button
            className="at-alerts-instant-btn"
            style={{ 
              background: sendingInstant ? 'rgba(239, 68, 68, 0.4)' : '#ef4444', 
              color: 'white', 
              padding: '12px 24px', 
              borderRadius: '12px', 
              border: 'none',
              cursor: sendingInstant ? 'not-allowed' : 'pointer', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              fontWeight: '800', 
              transition: 'all 0.3s var(--ease)',
              boxShadow: sendingInstant ? 'none' : '0 8px 24px rgba(239, 68, 68, 0.25)',
              position: 'relative',
              overflow: 'hidden'
            }}
            disabled={sendingInstant}
            onClick={async () => {
              if (!user || !user.email) {
                addToast("Please sign in to send instant alerts.", "error");
                return;
              }
              
              setSendingInstant(true);
              addToast("Preparing atmospheric intelligence report...", "info");
              
              try {
                  // Identify target city for report
                  const targetCity = selectedCity || (monitoredCities.length > 0 ? monitoredCities[0] : "Delhi");
                  
                  // Fetch fresh data if needed (if currently showing placeholders)
                  let reportTemp = "Analyzing...";
                  let reportCond = "Analyzing...";
                  let reportAQI = "Monitoring...";
                  let reportAQICategory = "Analyzing...";

                  // Check if current context matches target city and has data
                  if (selectedCity?.toLowerCase() === targetCity.toLowerCase() && currentWeather) {
                    reportTemp = `${currentWeather.temperature.toFixed(1)}°C`;
                    reportCond = currentWeather.weather_condition || "Active";
                    if (aqiData) {
                      reportAQI = `Level ${aqiData.aqi}`;
                      reportAQICategory = AQI_CATEGORIES[aqiData.aqi] || "Unknown";
                    }
                  } else {
                    // Quick one-off fetch for the report
                    const api = await import("../services/api");
                    const weatherRes = await api.fetchWeather(targetCity);
                    if (weatherRes && weatherRes.data) {
                      const wData = weatherRes.data;
                      reportTemp = `${wData.temp.toFixed(1)}°C`;
                      reportCond = wData.condition || "Stable";
                      
                      const aqiRes = await api.fetchAQI(wData.lat, wData.lon);
                      if (aqiRes && aqiRes.data && aqiRes.data.aqi) {
                        reportAQI = `Level ${aqiRes.data.aqi}`;
                        reportAQICategory = AQI_CATEGORIES[aqiRes.data.aqi] || "Normal";
                      }
                    }
                  }

                  const richDescription = `
📍 LOCATION: ${targetCity.toUpperCase()}
🕒 STATUS: ACTIVE ATMOSPHERIC THREAT

CURRENT ENVIRONMENTAL METRICS:
• Temperature: ${reportTemp}
• Weather Condition: ${reportCond}
• Air Quality Index: ${reportAQI} (${reportAQICategory})

ASSESSMENT:
Our predictive models have identified significant atmospheric instability in ${targetCity}. This priority notification has been triggered to ensure immediate situational awareness.

RECOMMENDED SAFETY ACTIONS:
1. AIR QUALITY: Stay indoors if AQI levels are 'Poor' or 'Very Poor'.
2. MONITORING: Review real-time satellite imagery on your dashboard.
3. PREPARATION: Secure outdoor equipment if high wind speeds are expected.

Live Intelligence Report: https://atmostracking.vercel.app/dashboard
                  `.trim();

                  const res = await fetch("http://localhost:8000/api/alerts/send-instant", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ 
                        email: user.email, 
                        message: richDescription 
                      })
                  });

                  if (res.ok) {
                    addToast(`Atmospheric alert successfully dispatched to ${user.email}`, "success");
                  } else {
                    addToast("Server failed to dispatch alert. Please check connection.", "error");
                  }
              } catch (err) {
                  console.error(err);
                  addToast("Network protocol error while sending alert.", "error");
              } finally {
                  setSendingInstant(false);
              }
            }}
          >
            {sendingInstant ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Loader2 size={18} />
                </motion.div>
                Dispatching...
              </>
            ) : (
              <><Bell size={18} /> Dispatch Atmospheric Alert</>
            )}
          </button>
        </div>
      </motion.div>

      {/* Professional Toast Container */}
      <div className="toast-container">
        <AnimatePresence>
          {toasts.map(toast => (
            <Toast 
              key={toast.id} 
              message={toast.message} 
              type={toast.type} 
              onClose={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
