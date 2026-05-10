import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogIn, Mail, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signInWithEmail } = useAuth() || {};
  const navigate = useNavigate();

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithEmail(email, password);
      
      // Trigger Login Email (Once per session/local)
      const loginEmailSent = localStorage.getItem(`at_login_email_${email}`);
      if (!loginEmailSent) {
        try {
          await fetch("http://localhost:8000/api/alerts/login-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, name: email.split('@')[0] })
          });
          localStorage.setItem(`at_login_email_${email}`, "true");
        } catch (err) {
          console.error("Failed to send login notification:", err);
        }
      }

      navigate("/dashboard");
    } catch (err) {
      setError(err.message?.replace("Firebase: ", "") || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] p-4 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]" />

      <div className="w-full max-w-md bg-slate-900/60 backdrop-blur-2xl border border-slate-800 rounded-3xl p-8 relative z-10 shadow-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-xl shadow-lg shadow-orange-500/20">
            🌪️
          </div>
          <div>
            <h2 className="text-xl font-bold text-white leading-tight">AtmosTrack</h2>
            <p className="text-xs text-slate-400">Atmospheric Intelligence</p>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
        <p className="text-slate-400 text-sm mb-6">Sign in to unlock personalized weather alerts.</p>

        {/* Feature Highlights */}
        <div className="mb-8 grid grid-cols-2 gap-2">
          {[
            { icon: "📉", label: "7-Day History" },
            { icon: "🔬", label: "Research Lab" },
            { icon: "📄", label: "AI Reports" },
            { icon: "📧", label: "Email Alerts" }
          ].map(f => (
            <div key={f.label} className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/5">
              <span className="text-sm">{f.icon}</span>
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">{f.label}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Mail size={16} />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/50 transition-all"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <Lock size={16} />
              </div>
              <input
                type={showPass ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/50 transition-all"
                placeholder="Your password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 mt-6 shadow-lg shadow-orange-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : <><LogIn size={18} /> Sign In</>}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-400">
          Don't have an account?{" "}
          <Link to="/register" className="text-orange-400 hover:text-orange-300 font-medium transition-colors">
            Create one
          </Link>
        </p>

        <div className="mt-6 flex items-center justify-center gap-4">
          <div className="h-px flex-1 bg-slate-800" />
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">OR</span>
          <div className="h-px flex-1 bg-slate-800" />
        </div>

        <button 
          onClick={() => navigate("/dashboard")}
          className="mt-6 w-full py-3 px-4 bg-slate-950/30 hover:bg-slate-950/50 border border-slate-800 text-slate-300 rounded-xl text-sm font-semibold transition-all hover:border-slate-700"
        >
          Continue as Guest (Free)
        </button>
      </div>
    </div>
  );
}
