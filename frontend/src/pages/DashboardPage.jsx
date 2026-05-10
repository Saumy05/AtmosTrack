import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWeatherContext } from "../context/WeatherContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { getWeatherTheme } from "../utils/helpers";
import OpenWeatherPanel from "../components/OpenWeatherPanel";
import AQICard from "../components/AQICard";
import ForecastSection from "../components/ForecastSection";
import AIWeatherAlerts from "../components/AIWeatherAlerts";
import AIWeatherInsights from "../components/AIWeatherInsights";
import OutfitRecommender from "../components/OutfitRecommender";
import LoadingSpinner from "../components/LoadingSpinner";
import IndianCityGrid from "../components/IndianCityGrid";
import TrackedCities from "../components/TrackedCities";
import AIWeatherAssistant from "../components/AIWeatherAssistant";
import {
  Thermometer, Droplets, Wind, Eye, Gauge, Activity,
  TrendingUp, AlertTriangle, Sparkles
} from "lucide-react";

function QuickStatCard({ icon: Icon, label, value, unit, color, delay }) {
  return (
    <motion.div
      className="at-stat-card shadow-[0_8px_32px_rgba(0,0,0,0.1)] hover:shadow-[0_8px_32px_rgba(255,153,51,0.15)] transition-all duration-300 relative overflow-hidden group"
      style={{ 
        "--stat-color": color, 
        borderRadius: '24px', 
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(16px)'
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ delay, duration: 0.4 }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <div className="at-stat-icon relative z-10" style={{ background: `${color}20`, color, borderRadius: '14px', filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.2))' }}>
        <Icon size={18} />
      </div>
      <div className="at-stat-body relative z-10">
        <div className="at-stat-label text-blue-100/80 font-medium">{label}</div>
        <div className="at-stat-value text-white drop-shadow-sm">
          {value}<span className="at-stat-unit text-blue-200/60">{unit}</span>
        </div>
      </div>
    </motion.div>
  );
}

function SeverityScore({ weather, aqi }) {
  const score = useMemo(() => {
    if (!weather) return null;
    let s = 100;
    const temp = weather.temperature || 25;
    if (temp > 42 || temp < 5) s -= 25;
    else if (temp > 38 || temp < 12) s -= 12;
    const hum = weather.humidity || 50;
    if (hum > 90 || hum < 15) s -= 15;
    const wind = (weather.wind_speed || 0) * 3.6;
    if (wind > 50) s -= 20;
    else if (wind > 30) s -= 10;
    const vis = weather.visibility || 10000;
    if (vis < 500) s -= 20;
    else if (vis < 2000) s -= 10;
    if (aqi?.aqi >= 4) s -= 20;
    else if (aqi?.aqi === 3) s -= 10;
    return Math.max(0, Math.min(100, Math.round(s)));
  }, [weather, aqi]);

  if (!score && score !== 0) return null;
  const color = score >= 75 ? "#34d399" : score >= 50 ? "#fbbf24" : score >= 25 ? "#f97316" : "#ef4444";
  const label = score >= 75 ? "Favorable" : score >= 50 ? "Moderate" : score >= 25 ? "Unfavorable" : "Hazardous";

  return (
    <motion.div
      className="at-severity-card shadow-[0_8px_32px_rgba(0,0,0,0.1)] hover:shadow-[0_8px_32px_rgba(255,153,51,0.15)] transition-all duration-300 relative overflow-hidden group"
      style={{ 
        borderRadius: '24px', 
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(16px)'
      }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ delay: 0.3 }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <div className="at-severity-header text-blue-100/80 font-medium relative z-10">
        <Activity size={16} className="text-orange-400" />
        <span>Environmental Severity Score</span>
      </div>
      <div className="at-severity-body relative z-10">
        <div className="at-severity-ring" style={{ "--score-color": color }}>
          <svg viewBox="0 0 100 100" className="at-severity-svg drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="40" fill="none"
              stroke={color} strokeWidth="8"
              strokeDasharray={`${score * 2.51} 251`}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              style={{ transition: "stroke-dasharray 1s ease", filter: `drop-shadow(0 0 6px ${color}80)` }}
            />
          </svg>
          <div className="at-severity-score-text">
            <span className="at-severity-num text-white drop-shadow-md">{score}</span>
            <span className="at-severity-label font-medium" style={{ color }}>{label}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const {
    currentWeather, aqiData, forecast, hourlyData, dailyData,
    uvi, loading, panelLoading, error, clearError,
    selectedCity, trackedCities, removeCityData, selectCity
  } = useWeatherContext();
  const { user } = useAuth() || {};
  const { isLightMode } = useTheme();

  const [days] = useState(7);
  const isDashboardLoading = (loading || panelLoading) && !!selectedCity;

  const handleSelect = (city) => selectCity(city, days);

  const theme = useMemo(() => {
    const condition = currentWeather?.weather_condition || "Clouds";
    return getWeatherTheme(condition) || {
      primary: "#ff9933", secondary: "#ff5500", accent: "#4f9cff",
      glow: "rgba(255,153,51,0.15)"
    };
  }, [currentWeather]);

  return (
    <div className="at-page at-dashboard-page">
      {/* Page Title */}
      <div className="at-page-header">
        <div>
          <h1 className="at-page-title">
            <Sparkles size={22} className="at-title-icon" />
            Atmospheric Dashboard
          </h1>
          <p className="at-page-subtitle">
            Real-time environmental intelligence for {selectedCity || "your selected city"}
          </p>
        </div>
        {selectedCity && (
          <div className="at-live-badge">
            <span className="at-live-dot" />
            LIVE
          </div>
        )}
      </div>

      {/* Guest Mode Upsell Banner */}
      {!user && (
        <motion.div 
          className="at-guest-banner shadow-lg hover:shadow-2xl transition-all duration-500"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.01 }}
          style={{ 
            background: 'linear-gradient(135deg, rgba(255, 153, 51, 0.1), rgba(255, 85, 0, 0.05))',
            border: 'none',
            borderRadius: '24px',
            padding: '20px 28px',
            marginBottom: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            backdropFilter: 'blur(12px)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <motion.div 
              whileHover={{ rotate: 15 }}
              style={{ 
              width: '48px', height: '48px', borderRadius: '16px', 
              background: 'linear-gradient(135deg, #ff9933, #ff5500)', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '24px', boxShadow: '0 8px 16px rgba(255,153,51,0.3)'
            }}>
              🔓
            </motion.div>
            <div>
              <h4 style={{ margin: 0, color: 'inherit', fontSize: '16px', fontWeight: '700' }}>Guest Mode Active</h4>
              <p style={{ margin: '4px 0 0 0', color: 'inherit', fontSize: '14px', opacity: 0.8 }}>
                You're exploring public data. <strong style={{ color: '#ff9933' }}>Sign in</strong> to unlock 7-day history, AI reports, and automated research modules.
              </p>
            </div>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.location.href = '/login'}
            style={{ 
              background: 'linear-gradient(135deg, #ff9933, #ff5500)', color: '#fff', border: 'none', 
              padding: '10px 24px', borderRadius: '12px', fontSize: '14px', 
              fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap',
              boxShadow: '0 8px 20px rgba(255, 153, 51, 0.35)'
            }}
          >
            Upgrade to Pro
          </motion.button>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            className="at-error-banner"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            ⚠️ {error}
            <button onClick={clearError}>×</button>
          </motion.div>
        )}

        {!selectedCity && !loading ? (
          <motion.div
            key="welcome"
            className="at-welcome"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="at-welcome-hero relative overflow-hidden bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-12 shadow-[0_8px_32px_rgba(0,0,0,0.2)] mb-10 z-10 text-center">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-orange-500/10 mix-blend-overlay pointer-events-none"></div>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-400/20 via-transparent to-transparent opacity-60 pointer-events-none"></div>
              
              <motion.div 
                className="mx-auto w-32 h-32 mb-8 relative z-10"
                animate={{ y: [-10, 10, -10] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-orange-400 rounded-full blur-2xl opacity-40 animate-pulse"></div>
                <motion.div 
                  className="relative text-[80px] flex items-center justify-center h-full drop-shadow-[0_0_25px_rgba(255,255,255,0.8)]"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  🌏
                </motion.div>
              </motion.div>
              
              <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-orange-200 drop-shadow-lg mb-4 relative z-10">
                Welcome to AtmosTrack
              </h2>
              <p className="text-lg text-blue-100/80 max-w-2xl mx-auto mb-2 relative z-10">
                AI-Powered Atmospheric Intelligence &amp; Climate Analytics Platform
              </p>
              <p className="text-sm text-orange-200/60 relative z-10">
                Select a city from the grid below or search above to activate the full intelligence suite
              </p>
            </div>

            <div className="at-welcome-features">
              {[
                { icon: "🤖", label: "AI Insights Engine", pro: false },
                { icon: "⚠️", label: "Risk Prediction", pro: false },
                { icon: "🗺️", label: "Geospatial Observatory", pro: false },
                { icon: "🔬", label: "Research Lab", pro: true },
                { icon: "📉", label: "Historical Trends", pro: true },
                { icon: "📄", label: "AI Report Center", pro: true },
              ].map((f) => (
                <motion.div 
                  key={f.label} 
                  className={`dashboard-feature-card ${f.pro ? 'at-feature-pro' : ''} shadow-[0_8px_32px_rgba(0,0,0,0.1)] hover:shadow-[0_8px_32px_rgba(255,153,51,0.2)] transition-all duration-300 cursor-pointer`} 
                  whileHover={{ scale: 1.05, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  style={{ position: 'relative', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', padding: '20px', display: 'flex', alignItems: 'center', gap: '12px', color: '#fff' }}
                >
                  <span style={{ fontSize: '24px', filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.5))' }}>{f.icon}</span> <span style={{ fontWeight: 600, letterSpacing: '0.5px' }}>{f.label}</span>
                  {f.pro && (
                    <span style={{ 
                      position: 'absolute', top: '-8px', right: '-8px', 
                      fontSize: '9px', background: 'linear-gradient(135deg, #ff9933, #ff5500)', color: '#fff', 
                      padding: '4px 8px', borderRadius: '8px', fontWeight: '900', boxShadow: '0 4px 12px rgba(255,153,51,0.4)', border: '1px solid rgba(255,255,255,0.2)' 
                    }}>PRO</span>
                  )}
                </motion.div>
              ))}
            </div>

            <div className="at-welcome-city-grid relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-8 shadow-xl">
              <div className="at-section-label text-white/80 font-bold text-xl mb-6 border-b border-white/10 pb-4">Quick City Select</div>
              <IndianCityGrid onSelect={handleSelect} selectedCity={selectedCity} />
            </div>

            {trackedCities.length > 0 && (
              <div className="at-welcome-tracked relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-xl">
                <div className="at-section-label text-white/80 font-bold text-xl mb-6 border-b border-white/10 pb-4">Recent Cities</div>
                <TrackedCities
                  cities={trackedCities}
                  selectedCity={selectedCity}
                  onSelect={handleSelect}
                  onRemove={removeCityData}
                />
              </div>
            )}
          </motion.div>
        ) : loading && !selectedCity ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <LoadingSpinner />
          </motion.div>
        ) : selectedCity ? (
          <motion.div
            key="dashboard"
            className="at-dashboard-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {/* Row 1: AI Insights + Smart Wardrobe */}
            {currentWeather && (
              <div className="at-row at-ai-row">
                <AIWeatherInsights
                  selectedCity={selectedCity}
                  currentWeather={currentWeather}
                  forecast={forecast}
                  aqiData={aqiData}
                />
                <OutfitRecommender weather={currentWeather} selectedCity={selectedCity} />
              </div>
            )}

            {/* Row 2: Hero Weather Panel */}
            <div className="at-row">
              <OpenWeatherPanel
                city={selectedCity}
                weather={currentWeather}
                hourly={hourlyData}
                daily={dailyData}
                uvi={uvi}
                loading={isDashboardLoading}
                error={error}
                lightMode={isLightMode}
              />
            </div>

            {/* Row 3: Quick Stats */}
            {currentWeather && (
              <div className="at-quick-stats">
                <QuickStatCard icon={Thermometer} label="Temperature" value={currentWeather.temperature?.toFixed(1)} unit="°C" color="#f97316" delay={0} />
                <QuickStatCard icon={Droplets} label="Humidity" value={currentWeather.humidity} unit="%" color="#38bdf8" delay={0.05} />
                <QuickStatCard icon={Wind} label="Wind Speed" value={((currentWeather.wind_speed || 0) * 3.6).toFixed(0)} unit=" km/h" color="#a78bfa" delay={0.1} />
                <QuickStatCard icon={Eye} label="Visibility" value={((currentWeather.visibility || 10000) / 1000).toFixed(1)} unit=" km" color="#22c55e" delay={0.15} />
                <QuickStatCard icon={Gauge} label="Pressure" value={currentWeather.pressure} unit=" hPa" color="#fbbf24" delay={0.2} />
                <SeverityScore weather={currentWeather} aqi={aqiData} />
              </div>
            )}

            {/* Row 4: AQI + Forecast + Alerts */}
            {(aqiData || forecast) && (
              <div className="at-row at-aqi-forecast-row">
                {aqiData && <AQICard aqi={aqiData} lightMode={isLightMode} />}
                {forecast && (
                  <div className="at-forecast-col">
                    <ForecastSection forecast={forecast} />
                    <AIWeatherAlerts
                      forecast={forecast}
                      selectedCity={selectedCity}
                      currentWeather={currentWeather}
                      aqiData={aqiData}
                    />
                  </div>
                )}
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Floating AI Chatbot */}
      <AIWeatherAssistant selectedCity={selectedCity} currentWeather={currentWeather} />
    </div>
  );
}

