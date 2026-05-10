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

const NAV_ITEMS = [
  { to: "/dashboard",    icon: LayoutDashboard, label: "Dashboard",              sub: "Overview & Live Data", premium: false },
  { to: "/predictions",  icon: TrendingUp,      label: "Predictive Analytics",   sub: "ML Risk Engine",       premium: false },
  { to: "/research-lab", icon: FlaskConical,    label: "Climate Intelligence",   sub: "Research Laboratory",  premium: true },
  { to: "/comparison",   icon: GitCompare,      label: "Comparative Analytics",  sub: "City vs City",         premium: false },
  { to: "/history",      icon: Clock,           label: "Historical Trends",      sub: "Timeline Charts",      premium: true },
  { to: "/maps",         icon: Map,             label: "Geospatial Observatory", sub: "Interactive Atlas",    premium: false },
  { to: "/reports",      icon: FileText,        label: "Reports Center",         sub: "AI-Generated Reports", premium: true },
  { to: "/alerts",       icon: Bell,            label: "Alert System",           sub: "Smart Notifications",  premium: false },
  { to: "/settings",     icon: Settings,        label: "Settings",               sub: "System Configuration", premium: false },
];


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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth() || {};
  const { searchCity, loading, panelLoading, selectedCity } = useWeatherContext();
  const season = getIndianSeason(new Date().getMonth());

  const handleSearch = (city) => searchCity(city, 7);

  return (
    <div className="at-shell">
      {/* ── Top Navbar ── */}
      <header className="at-navbar">
        <div className="at-navbar-left">
          <button
            className="at-sidebar-toggle"
            onClick={() => setSidebarOpen(p => !p)}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="at-logo">
            <div className="at-logo-icon">
              <div className="at-pulse-ring" />
              🌪️
            </div>
            <div className="at-logo-text">
              <span className="at-logo-name">AtmosTrack</span>
              <span className="at-logo-tagline">AI Atmospheric Intelligence</span>
            </div>
          </div>
        </div>

        <div className="at-navbar-center">
          <CitySearch onSearch={handleSearch} loading={loading || panelLoading} />
        </div>

        <div className="at-navbar-right">
          <LiveClock />
          <span
            className="at-season-pill"
            style={{ color: season.color, borderColor: season.color, background: `${season.color}18` }}
          >
            {season.icon} {season.name}
          </span>
          <span className="at-india-badge">🇮🇳 India</span>

          {user ? (
            <div className="at-user-menu">
              <img
                src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.email)}&background=ff9933&color=fff`}
                alt="User"
                className="at-user-avatar"
              />
              <span className="at-user-name">{user.displayName?.split(" ")[0] || "User"}</span>
              <button className="at-logout-btn" onClick={logout}>Sign Out</button>
            </div>
          ) : (
            <NavLink to="/login" className="at-login-btn">
              <LogIn size={14} /> Sign In
            </NavLink>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button className="at-mobile-menu-btn" onClick={() => setMobileSidebarOpen(p => !p)}>
          <Menu size={20} />
        </button>
      </header>

      <div className="at-body">
        {/* ── Sidebar ── */}
        <AnimatePresence>
          {(sidebarOpen || mobileSidebarOpen) && (
            <motion.aside
              className={`at-sidebar ${mobileSidebarOpen ? "at-sidebar-mobile-open" : ""}`}
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              <div className="at-sidebar-inner">
                <div className="at-sidebar-label">Navigation</div>
                <nav className="at-nav">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isLocked = item.premium && !user;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) => `at-nav-item ${isActive ? "at-nav-item-active" : ""} ${isLocked ? "at-nav-item-locked" : ""}`}
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        {({ isActive }) => (
                          <>
                            <div className={`at-nav-icon-wrap ${isActive ? "at-nav-icon-active" : ""}`}>
                              {isLocked ? <LogIn size={14} style={{ opacity: 0.6 }} /> : <Icon size={16} />}
                            </div>
                            <div className="at-nav-text">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span className="at-nav-label">{item.label}</span>
                                {item.premium && (
                                  <span style={{ 
                                    fontSize: '8px', 
                                    padding: '1px 4px', 
                                    background: user ? 'rgba(52, 211, 153, 0.15)' : 'rgba(255, 153, 51, 0.15)',
                                    color: user ? '#34d399' : '#ff9933',
                                    borderRadius: '4px',
                                    fontWeight: '900',
                                    letterSpacing: '0.5px'
                                  }}>
                                    {user ? 'ACTIVE' : 'PRO'}
                                  </span>
                                )}
                              </div>
                              <span className="at-nav-sub">{item.sub}</span>
                            </div>
                            {isActive && (
                              <motion.div
                                className="at-nav-active-indicator"
                                layoutId="nav-indicator"
                                transition={{ duration: 0.2 }}
                              />
                            )}
                            <ChevronRight size={12} className="at-nav-arrow" />
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </nav>

                <div className="at-sidebar-footer">
                  <div className="at-sidebar-status">
                    <Zap size={12} className="at-status-dot" />
                    <span>System Online</span>
                  </div>
                  {selectedCity && (
                    <div className="at-sidebar-city-badge">
                      📍 {selectedCity}
                    </div>
                  )}
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* ── Main Content ── */}
        <main className="at-main">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="at-page-wrap"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
