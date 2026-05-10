import { motion } from "framer-motion";
import { useWeatherContext } from "../context/WeatherContext";
import { useTheme } from "../context/ThemeContext";
import ClimateIntelligence from "../components/ClimateIntelligence";
import { FlaskConical, Atom, Microscope, Globe2 } from "lucide-react";

const LAB_FEATURES = [
  { icon: "🔬", label: "Anomaly Detection", desc: "Real-time identification of atmospheric deviations from seasonal norms" },
  { icon: "🌐", label: "Regional Pattern Analysis", desc: "Multi-region climate pattern recognition across India" },
  { icon: "🤖", label: "Gemini AI Integration", desc: "Google Gemini AI generates research-grade atmospheric reports" },
  { icon: "📊", label: "Seasonal Deviation Analytics", desc: "Quantified deviation from historical seasonal expectations" },
  { icon: "⚡", label: "Severity Risk Matrix", desc: "Multi-dimensional environmental risk scoring system" },
  { icon: "📝", label: "Climate Intelligence Reports", desc: "Publication-quality atmospheric analysis output" },
];

export default function ResearchLabPage() {
  const {
    selectedCity, currentWeather, forecast, aqiData, loading
  } = useWeatherContext();
  const { isLightMode } = useTheme();

  return (
    <div className="at-page at-research-page">
      <div className="at-page-header">
        <div>
          <h1 className="at-page-title">
            <FlaskConical size={22} className="at-title-icon" />
            Climate Intelligence Lab
          </h1>
          <p className="at-page-subtitle">
            AI-powered atmospheric research · Anomaly detection · Pattern recognition
          </p>
        </div>
        <div className="at-page-header-badge" style={{ "--badge-color": "#a78bfa" }}>
          <Atom size={14} /> Research Grade
        </div>
      </div>

      {/* Lab Feature Cards */}
      <motion.div
        className="at-lab-features"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {LAB_FEATURES.map((f, i) => (
          <motion.div
            key={f.label}
            className="at-lab-feature-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
          >
            <span className="at-lab-feature-icon">{f.icon}</span>
            <div>
              <div className="at-lab-feature-name">{f.label}</div>
              <div className="at-lab-feature-desc">{f.desc}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* System Status */}
      <motion.div
        className="at-lab-status-bar"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className="at-lab-status-item">
          <span className="at-lab-status-dot active" />
          <span>Anomaly Detection: Active</span>
        </div>
        <div className="at-lab-status-item">
          <span className="at-lab-status-dot active" />
          <span>Pattern Engine: Online</span>
        </div>
        <div className="at-lab-status-item">
          <span className="at-lab-status-dot active" />
          <span>Gemini AI: Connected</span>
        </div>
        <div className="at-lab-status-item">
          <span className="at-lab-status-dot" style={{ background: selectedCity ? "#22c55e" : "#64748b" }} />
          <span>City Data: {selectedCity || "Awaiting Selection"}</span>
        </div>
      </motion.div>

      {/* Main Climate Intelligence Component */}
      {!selectedCity && !loading ? (
        <div className="at-empty-state">
          <Microscope size={48} className="at-empty-icon" />
          <h3>Activate the Research Laboratory</h3>
          <p>Select any Indian city from the Dashboard to begin atmospheric analysis. The Research Lab will automatically analyze atmospheric anomalies, seasonal deviations, and generate an AI-powered climate intelligence report.</p>
        </div>
      ) : (
        <ClimateIntelligence
          selectedCity={selectedCity}
          currentWeather={currentWeather}
          forecast={forecast}
          aqiData={aqiData}
          lightMode={isLightMode}
        />
      )}
    </div>
  );
}
