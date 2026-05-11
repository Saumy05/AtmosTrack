import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { Moon, Sun, Monitor, Bell, Shield, Database, Trash2, FlaskConical } from "lucide-react";
import { useWeatherContext } from "../context/WeatherContext";

export default function SettingsPage() {
  const { 
    isLightMode, toggleTheme, brightness, setBrightness, 
    primaryColor, setPrimaryColor, t, language, setLanguage 
  } = useTheme();
  const { trackedCities, removeCityData } = useWeatherContext();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      className="p-8 max-w-4xl mx-auto"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <header className="mb-12">
        <h1 className="text-4xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Settings</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "1.1rem" }}>Manage your atmospheric preferences and system configuration.</p>
      </header>

      <div className="grid gap-8">
        {/* Appearance Section */}
        <motion.section variants={item} className="p-8 shadow-lg" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="flex items-center gap-3 mb-6">
            <Monitor className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>{t("theme")}</h2>
          </div>

          <div className="flex items-center justify-between p-6 rounded-2xl border" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
            <div>
              <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{t("theme")}</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Toggle between professional dark mode and high-visibility light mode.</p>
            </div>
            <button 
              onClick={toggleTheme}
              className="flex items-center gap-3 px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white rounded-xl font-bold transition-all shadow-xl shadow-orange-500/25"
            >
              {isLightMode ? <Sun size={20} /> : <Moon size={20} />}
              {isLightMode ? "Light Mode" : "Dark Mode"}
            </button>
          </div>

          {/* Language Preference */}
          <div className="flex items-center justify-between p-6 rounded-2xl border mt-4" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
            <div>
              <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{t("language")}</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Select your preferred platform language.</p>
            </div>
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl font-bold text-sm focus:border-orange-500 outline-none"
              style={{ color: "var(--text-primary)", background: "var(--bg-1)" }}
            >
              <option value="en">English (US)</option>
              <option value="hi">हिन्दी (India)</option>
            </select>
          </div>

          <div className="flex items-center justify-between p-6 rounded-2xl border mt-4" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
            <div className="w-full">
              <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{t("brightness")}</p>
              <div className="flex items-center gap-4 mt-4">
                <input 
                  type="range" 
                  min="50" 
                  max="100" 
                  value={brightness} 
                  onChange={(e) => setBrightness(e.target.value)}
                  className="w-full accent-orange-500"
                />
                <span className="font-bold" style={{ color: "var(--text-primary)" }}>{brightness}%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-6 rounded-2xl border mt-4" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
            <div className="flex-1">
              <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{t("primaryColor")}</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Choose a custom default color for the application.</p>
            </div>
            <div className="flex items-center gap-3">
              <input 
                type="color" 
                value={primaryColor || "#ff9933"} 
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-10 h-10 rounded cursor-pointer border-0 p-0"
                style={{ background: "transparent" }}
              />
              <button 
                onClick={() => setPrimaryColor("")} 
                className="text-xs px-3 py-1 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 font-bold"
              >
                Reset
              </button>
            </div>
          </div>
        </motion.section>

        {/* Notifications Section */}
        <motion.section variants={item} className="p-8 shadow-lg" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="flex items-center gap-3 mb-6">
            <Bell className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Alert Preferences</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-6 rounded-2xl border" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
              <div>
                <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Emergency Smart Alerts</p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>Receive instant push notifications for storms and heatwaves.</p>
              </div>
              <div className="w-14 h-7 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-full relative p-1 cursor-pointer">
                <div className="w-5 h-5 bg-emerald-400 rounded-full absolute right-1 shadow-sm shadow-emerald-500/50" />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Research Features Section */}
        <motion.section variants={item} className="p-8 shadow-lg" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="flex items-center gap-3 mb-6">
            <FlaskConical className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Research Modules</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-6 rounded-2xl border" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
              <div>
                <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Atmospheric Health Intelligence</p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>Enable advanced medical-grade air quality and respiratory risk mapping.</p>
              </div>
              <div className="w-14 h-7 bg-orange-500/10 border-2 border-orange-500/30 rounded-full relative p-1 cursor-pointer">
                <div className="w-5 h-5 bg-orange-500 rounded-full absolute right-1 shadow-sm shadow-orange-500/50" />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Data Management Section */}
        <motion.section variants={item} className="p-8 shadow-lg" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="flex items-center gap-3 mb-6">
            <Database className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Data & Privacy</h2>
          </div>

          <div className="space-y-6">
            <div className="p-6 rounded-2xl border" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Recent Search History</p>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>Manage cities tracked in your recent dashboard view.</p>
                </div>
                <span className="px-4 py-1.5 font-bold rounded-full text-xs border" style={{ background: "var(--bg-1)", borderColor: "var(--card-border)", color: "var(--text-primary)" }}>{trackedCities.length} CITIES</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {trackedCities.map((city) => (
                  <div key={city.city} className="flex items-center gap-2 pl-4 pr-2 py-2 border rounded-xl text-sm font-medium transition-all hover:border-orange-500/50" style={{ background: "var(--bg-1)", borderColor: "var(--card-border)", color: "var(--text-secondary)" }}>
                    {city.city}
                    <button 
                      onClick={() => removeCityData(city.city)}
                      className="p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={() => {
                  if (window.confirm("Are you sure you want to clear your entire search history?")) {
                    trackedCities.forEach(c => removeCityData(c.city));
                  }
                }}
                className="flex items-center justify-center gap-2 text-slate-500 text-sm font-semibold hover:text-red-500 transition-colors px-6 py-4 rounded-2xl border border-dashed border-slate-300 hover:border-red-500/50 hover:bg-red-500/5"
              >
                <Trash2 size={18} />
                Clear All Search Data
              </button>
              
              <button 
                onClick={() => {
                  if (window.confirm("CRITICAL ACTION: This will reset all your atmospheric preferences, theme, and saved cities. Proceed?")) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="flex items-center justify-center gap-2 text-slate-500 text-sm font-semibold hover:text-red-500 transition-colors px-6 py-4 rounded-2xl border border-dashed border-slate-300 hover:border-red-500/50 hover:bg-red-500/5"
              >
                <Database size={18} />
                Reset Platform Defaults
              </button>
            </div>

            <button className="flex items-center gap-2 text-indigo-500 text-sm font-semibold hover:text-indigo-400 transition-colors px-4 py-2 rounded-xl border border-transparent hover:border-indigo-500/20 hover:bg-indigo-500/5">
              <Shield size={16} />
              Export Atmospheric Profile Data (GDPR)
            </button>
          </div>
        </motion.section>
      </div>
    </motion.div>
  );
}
