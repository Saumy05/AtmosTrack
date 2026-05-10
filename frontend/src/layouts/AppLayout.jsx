import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, TrendingUp, FlaskConical, GitCompare,
  Clock, Map, FileText, Bell, LogIn, Menu, X,
  Zap, ChevronRight, Settings
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import CitySearch from "../components/CitySearch";
import { useWeatherContext } from "../context/WeatherContext";
import { getIndianSeason } from "../utils/helpers";
import AtmosphereParticles from "../components/AtmosphereParticles";
import { useTheme } from "../context/ThemeContext";

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="at-clock">
      <Clock size={12} />
      {time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })}
    </span>
  );
}

export default function AppLayout({ children }) {
  const { t } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth() || {};
  const { searchCity, loading, panelLoading, selectedCity } = useWeatherContext();
  const season = getIndianSeason(new Date().getMonth());

  const NAV_ITEMS = [
    { to: "/dashboard",    icon: LayoutDashboard, label: t("dashboard"),    sub: "Overview & Live Data", premium: false },
    { to: "/predictions",  icon: TrendingUp,      label: "ML Analytics",    sub: "ML Risk Engine",       premium: false },
    { to: "/research-lab", icon: FlaskConical,    label: t("researchLab"),  sub: "Research Laboratory",  premium: true },
    { to: "/comparison",   icon: GitCompare,      label: t("comparison"),   sub: "City vs City",         premium: false },
    { to: "/maps",         icon: Map,             label: t("maps"),         sub: "Interactive Atlas",    premium: false },
    { to: "/alerts",       icon: Bell,            label: t("alerts"),       sub: "Smart Notifications",  premium: false },
    { to: "/settings",     icon: Settings,        label: t("settings"),     sub: "System Configuration", premium: false },
  ];

  const handleSearch = (city) => searchCity(city, 7);

  return (
    <div className="at-shell relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-800 via-blue-900 to-slate-800">
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-orange-400/20 via-transparent to-transparent opacity-80 mix-blend-screen animate-pulse" style={{ animationDuration: '4s' }}></div>
        <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-500/15 via-transparent to-transparent rotate-12 opacity-50 animate-spin" style={{ animationDuration: '60s' }}></div>
      </div>
      
      <AtmosphereParticles />

      <div className="relative z-10 flex flex-col h-screen">
        <header className="at-navbar bg-white/5 backdrop-blur-md border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
          <div className="at-navbar-left">
            <button className="at-sidebar-toggle text-white/80 hover:text-white" onClick={() => setSidebarOpen(p => !p)}>
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div className="at-logo">
              <div className="at-logo-icon bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-lg shadow-orange-500/30">🌪️</div>
              <div className="at-logo-text">
                <span className="at-logo-name text-white">AtmosTrack</span>
                <span className="at-logo-tagline text-blue-200">AI Intelligence</span>
              </div>
            </div>
          </div>

          <div className="at-navbar-center">
            <CitySearch onSearch={handleSearch} loading={loading || panelLoading} />
          </div>

          <div className="at-navbar-right">
            <LiveClock />
            <span className="at-india-badge bg-white/10 text-white border-white/20">🇮🇳 {t("india")}</span>
            {user ? (
              <div className="at-user-menu text-white">
                <img src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.email)}&background=ff9933&color=fff`} alt="User" className="at-user-avatar ring-2 ring-orange-500/50" />
                <span className="at-user-name">{user.displayName?.split(" ")[0] || "User"}</span>
                <button className="at-logout-btn hover:bg-white/10" onClick={logout}>{t("logout")}</button>
              </div>
            ) : (
              <NavLink to="/login" className="at-login-btn bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white shadow-lg shadow-orange-500/30 border-none">
                <LogIn size={14} /> {t("home")}
              </NavLink>
            )}
          </div>
          <button className="at-mobile-menu-btn text-white" onClick={() => setMobileSidebarOpen(p => !p)}>
            <Menu size={20} />
          </button>
        </header>

        <div className="at-body flex-1 overflow-hidden">
          <AnimatePresence>
            {(sidebarOpen || mobileSidebarOpen) && (
              <motion.aside
                className={`at-sidebar bg-white/5 backdrop-blur-xl border-r border-white/10 shadow-[4px_0_24px_rgba(0,0,0,0.1)] ${mobileSidebarOpen ? "at-sidebar-mobile-open" : ""}`}
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 260, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
              >
                <div className="at-sidebar-inner">
                  <nav className="at-nav">
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const isLocked = item.premium && !user;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          className={({ isActive }) => `at-nav-item hover:bg-white/10 transition-colors ${isActive ? "at-nav-item-active bg-white/10" : ""} ${isLocked ? "at-nav-item-locked opacity-70" : ""}`}
                          onClick={() => setMobileSidebarOpen(false)}
                        >
                          {({ isActive }) => (
                            <>
                              <div className={`at-nav-icon-wrap text-blue-200 ${isActive ? "at-nav-icon-active text-orange-400" : ""}`}>
                                {isLocked ? <LogIn size={14} style={{ opacity: 0.6 }} /> : <Icon size={16} />}
                              </div>
                              <div className="at-nav-text">
                                <div className="flex items-center gap-2">
                                  <span className={`at-nav-label ${isActive ? 'text-white' : 'text-blue-100'}`}>{item.label}</span>
                                </div>
                                <span className="at-nav-sub text-blue-200/60">{item.sub}</span>
                              </div>
                              <ChevronRight size={12} className="at-nav-arrow text-blue-200/40" />
                            </>
                          )}
                        </NavLink>
                      );
                    })}
                  </nav>

                  <div className="at-sidebar-footer border-t border-white/10">
                    <div className="at-sidebar-status text-emerald-400 bg-emerald-400/10">
                      <Zap size={12} className="at-status-dot" />
                      <span>{t("stable")}</span>
                    </div>
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          <main className="at-main overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div key={location.pathname} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="at-page-wrap">
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}
