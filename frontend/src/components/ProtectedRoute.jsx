import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, authLoading, logout } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0b0f19] text-slate-400 gap-4">
        <div className="w-9 h-9 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
        <span className="text-sm">Verifying Authentication…</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.emailVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] p-4 font-sans">
        <div className="max-w-md w-full bg-slate-900/50 border border-slate-800 rounded-3xl p-8 text-center backdrop-blur-xl shadow-2xl">
          <div className="text-5xl mb-6">📧</div>
          <h2 className="text-2xl font-bold text-white mb-4">Verify Your Email</h2>
          <p className="text-slate-400 mb-8 leading-relaxed">
            We've sent a verification link to <strong className="text-slate-200">{user.email}</strong>. 
            Please check your inbox and click the link to activate your account.
          </p>
          <div className="flex flex-col gap-3">
            <button 
              onClick={async () => {
                await user.reload();
                window.location.reload();
              }}
              className="w-full py-3 px-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white rounded-xl font-medium transition-all shadow-lg shadow-orange-500/20"
            >
              I've verified my email
            </button>
            <button 
              onClick={logout}
              className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
