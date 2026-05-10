import { motion } from "framer-motion";
import CityComparison from "../components/CityComparison";
import { GitCompare, Layers, Scale } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function ComparisonPage() {
  const { isLightMode } = useTheme();
  
  return (
    <div className="at-page at-comparison-page">
      <div className="at-page-header">
        <div>
          <h1 className="at-page-title">
            <GitCompare size={22} className="at-title-icon" />
            Comparative Analytics
          </h1>
          <p className="at-page-subtitle">
            Side-by-side atmospheric analysis · Multi-city intelligence comparison
          </p>
        </div>
        <div className="at-page-header-badge" style={{ "--badge-color": "#22c55e" }}>
          <Scale size={14} /> Dual City Mode
        </div>
      </div>

      <motion.div
        className="at-comparison-info"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="at-comparison-info-cards">
          <div className="at-comp-info-card shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1" style={{ borderRadius: '20px', border: 'none', background: 'var(--card-bg)' }}>
            <Layers size={16} style={{ color: "#f97316" }} />
            <div>
              <div className="at-comp-info-title">5 Atmospheric Metrics</div>
              <div className="at-comp-info-desc">Temperature, humidity, wind, pressure, feels-like</div>
            </div>
          </div>
          <div className="at-comp-info-card shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1" style={{ borderRadius: '20px', border: 'none', background: 'var(--card-bg)' }}>
            <GitCompare size={16} style={{ color: "#38bdf8" }} />
            <div>
              <div className="at-comp-info-title">Real-time Comparison</div>
              <div className="at-comp-info-desc">Live data fetched simultaneously from both cities</div>
            </div>
          </div>
          <div className="at-comp-info-card shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1" style={{ borderRadius: '20px', border: 'none', background: 'var(--card-bg)' }}>
            <span style={{ fontSize: 16 }}>✨</span>
            <div>
              <div className="at-comp-info-title">AI Observations</div>
              <div className="at-comp-info-desc">Automated differential analysis with data insights</div>
            </div>
          </div>
        </div>
      </motion.div>

      <CityComparison lightMode={isLightMode} />
    </div>
  );
}

