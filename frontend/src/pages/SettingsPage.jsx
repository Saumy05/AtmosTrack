import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { Moon, Sun, Monitor, Bell, Shield, Database, Trash2, FlaskConical, Zap, RefreshCw } from "lucide-react";
import { useWeatherContext } from "../context/WeatherContext";
import { useAuth } from "../context/AuthContext";
import { syncUserSettings } from "../services/userService";
import { useState } from "react";

export default function SettingsPage() {
  const { 
    isLightMode, toggleTheme, brightness, setBrightness, 
    primaryColor, setPrimaryColor, t, language, setLanguage,
    smartAlerts, setSmartAlerts, healthIntelligence, setHealthIntelligence
  } = useTheme();
  const { trackedCities, removeCityData } = useWeatherContext();
  const { user } = useAuth() || {};
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState(null);

  const handleSyncNow = async () => {
    if (!user) {
      alert("Please login to sync your preferences with the cloud.");
      return;
    }

    setSyncing(true);
    try {
      const settings = {
        theme: isLightMode ? "light" : "dark",
        brightness,
        primaryColor,
        language,
        smartAlerts,
        healthIntelligence,
        trackedCities
      };
      await syncUserSettings(user.uid || user.email, settings);
      setLastSynced(new Date().toLocaleTimeString());
    } catch (err) {
      console.error("Sync failed:", err);
    } finally {
      setSyncing(false);
    }
  };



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

  const themeBtnText = isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode";
  const themeBtnIcon = isLightMode ? <Moon size={20} /> : <Sun size={20} />;

  return (
    <motion.div 
      className="p-4 md:p-8 max-w-4xl mx-auto"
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
        <motion.section variants={item} className="p-6 md:p-8 shadow-lg" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="flex items-center gap-3 mb-6">
            <Monitor className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>{t("theme")}</h2>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-2xl border gap-4" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
            <div>
              <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{t("theme")}</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Toggle between professional dark mode and high-visibility light mode.</p>
            </div>
            <button 
              onClick={toggleTheme}
              className="flex items-center justify-center gap-3 px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white rounded-xl font-bold transition-all shadow-xl shadow-orange-500/25"
            >
              {themeBtnIcon}
              {themeBtnText}
            </button>
          </div>

          {/* Language Preference */}
          <div className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-2xl border mt-4 gap-4" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
            <div>
              <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>{t("language")}</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Select your preferred platform language.</p>
            </div>
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl font-bold text-sm focus:border-orange-500 outline-none w-full md:w-auto"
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
                <span className="font-bold w-12 text-right" style={{ color: "var(--text-primary)" }}>{brightness}%</span>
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
        <motion.section variants={item} className="p-6 md:p-8 shadow-lg" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="flex items-center gap-3 mb-6">
            <Bell className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Alert Preferences</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-6 rounded-2xl border cursor-pointer" 
                 style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}
                 onClick={() => setSmartAlerts(!smartAlerts)}
            >
              <div>
                <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Emergency Smart Alerts</p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>Receive instant push notifications for storms and heatwaves.</p>
              </div>
              <div className={`w-14 h-7 rounded-full relative p-1 transition-colors ${smartAlerts ? "bg-emerald-500/20 border-emerald-500/30" : "bg-slate-500/10 border-white/10"} border-2`}>
                <motion.div 
                  animate={{ x: smartAlerts ? 28 : 0 }}
                  className={`w-5 h-5 rounded-full shadow-sm ${smartAlerts ? "bg-emerald-400 shadow-emerald-500/50" : "bg-slate-400"}`}
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Research Features Section */}
        <motion.section variants={item} className="p-6 md:p-8 shadow-lg" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="flex items-center gap-3 mb-6">
            <FlaskConical className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Research Modules</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-6 rounded-2xl border cursor-pointer" 
                 style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}
                 onClick={() => setHealthIntelligence(!healthIntelligence)}
            >
              <div>
                <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Atmospheric Health Intelligence</p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>Enable advanced medical-grade air quality and respiratory risk mapping.</p>
              </div>
              <div className={`w-14 h-7 rounded-full relative p-1 transition-colors ${healthIntelligence ? "bg-orange-500/20 border-orange-500/30" : "bg-slate-500/10 border-white/10"} border-2`}>
                <motion.div 
                  animate={{ x: healthIntelligence ? 28 : 0 }}
                  className={`w-5 h-5 rounded-full shadow-sm ${healthIntelligence ? "bg-orange-400 shadow-orange-500/50" : "bg-slate-400"}`}
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Data Management Section */}
        <motion.section variants={item} className="p-6 md:p-8 shadow-lg" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="flex items-center gap-3 mb-6">
            <Database className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Data & Privacy</h2>
          </div>

          <div className="space-y-6">
            <div className="p-6 rounded-2xl border" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)" }}>
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-2">
                <div>
                  <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Recent Search History</p>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>Manage cities tracked in your recent dashboard view.</p>
                </div>
                <span className="px-4 py-1.5 font-bold rounded-full text-xs border w-fit" style={{ background: "var(--bg-1)", borderColor: "var(--card-border)", color: "var(--text-primary)" }}>{trackedCities.length} CITIES</span>
              </div>
              
              <div className="flex flex-wrap gap-2 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                {trackedCities.map((city) => (
                   <div key={city.city} className="flex items-center gap-2 pl-4 pr-2 py-2 border rounded-xl text-sm font-medium transition-all hover:border-orange-500/50 shadow-sm" style={{ background: "var(--bg-1)", borderColor: "var(--card-border)", color: "var(--text-secondary)" }}>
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

            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={async () => {
                  if (window.confirm("Are you sure you want to clear your entire search history?")) {
                    // Properly await all removals
                    const citiesToClear = [...trackedCities];
                    for (const cityObj of citiesToClear) {
                      await removeCityData(cityObj.city);
                    }
                    // Explicitly clear local storage key just in case
                    localStorage.removeItem("atmostrack_tracked_cities");
                    alert("Search history cleared successfully.");
                  }
                }}
                className="flex items-center justify-center gap-2 text-slate-500 text-sm font-semibold hover:text-red-500 transition-colors px-6 py-4 rounded-2xl border border-dashed border-slate-300 hover:border-red-500/50 hover:bg-red-500/5"
              >
                <Trash2 size={18} />
                Clear All Search Data
              </button>
            </div>
          </div>
        </motion.section>

        {/* Cloud Integration Section */}
        <motion.section variants={item} className="p-6 md:p-8 shadow-lg overflow-hidden relative" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="flex items-center gap-3 mb-6">
            <Zap className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>Cloud Intelligence Sync</h2>
          </div>

          <div className="p-6 rounded-2xl border bg-orange-500/5 border-orange-500/20">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-orange-500 rounded-2xl text-white">
                <Database size={24} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-lg" style={{ color: "var(--text-primary)" }}>Sync Local Profile with Cloud</p>
                <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>Ensure your atmospheric preferences and research data are backed up to the secure AtmosTrack backend.</p>
                
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap gap-3">
                    <button 
                      onClick={handleSyncNow}
                      disabled={syncing}
                      className="flex items-center gap-2 px-6 py-2 bg-orange-500 text-white rounded-xl font-bold text-sm transition-all hover:bg-orange-600 disabled:opacity-50"
                    >
                      {syncing ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          Synchronizing...
                        </>
                      ) : (
                        <>
                          <Database size={16} />
                          Sync Now
                        </>
                      )}
                    </button>

                  </div>
                  {lastSynced && (
                    <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                      <Shield size={12} />
                      Intelligence Backup Verified: {lastSynced}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Project Credits Section */}
        <motion.section variants={item} className="p-6 md:p-8 shadow-lg overflow-hidden relative" style={{ background: "var(--card-bg)", border: "1px solid var(--card-border)", borderRadius: "var(--r)" }}>
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
            <Zap size={200} fill="currentColor" className="text-orange-500" />
          </div>

          <div className="flex items-center gap-3 mb-8">
            <Shield className="text-orange-400" size={24} />
            <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>System Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em] mb-2">Developed & Architected By</p>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-xl font-black text-white shadow-xl shadow-orange-500/20">
                    ST
                  </div>
                  <div>
                    <h3 className="text-2xl font-black tracking-tight" style={{ color: "var(--text-primary)" }}>Saumya Tiwari</h3>
                    <p className="text-sm font-bold bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full w-fit">Lead Intelligence Engineer</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-2">Project Vision</p>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  AtmosTrack was designed as a high-fidelity atmospheric intelligence engine, combining real-time meteorological data with predictive analytics to provide actionable weather insights. Developed as a capstone B.Tech project focusing on Full-Stack Architecture and Data Visualization.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Core Tech Stack</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  "React 18 & Vite", "Node.js / Express", "Firebase Auth", "OpenWeather API", "Framer Motion", "Chart.js / Recharts"
                ].map(tech => (
                  <div key={tech} className="px-3 py-2 rounded-xl border text-[11px] font-bold text-center" style={{ background: "var(--bg-2)", borderColor: "var(--card-border)", color: "var(--text-secondary)" }}>
                    {tech}
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t border-dashed border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">System Status</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[11px] font-black text-emerald-500">v2.4.0 STABLE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </motion.div>
  );
}
