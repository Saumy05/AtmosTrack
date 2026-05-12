import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Zap } from "lucide-react";

export default function WelcomeScreen({ onComplete }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onComplete, 500); // Give time for exit animation
    }, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#07111f] overflow-hidden"
        >
          {/* Animated Background Orbs */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute top-1/4 -left-20 w-96 h-96 bg-orange-500/20 rounded-full blur-[120px]"
          />
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ duration: 5, repeat: Infinity, delay: 1 }}
            className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px]"
          />

          <div className="relative flex flex-col items-center">
            {/* Logo Animation */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ 
                type: "spring",
                stiffness: 100,
                damping: 15,
                delay: 0.2 
              }}
              className="w-32 h-32 mb-8 relative"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-orange-600 rounded-3xl blur-2xl opacity-40 animate-pulse" />
              <div className="relative w-full h-full bg-gradient-to-br from-orange-500 to-orange-700 rounded-3xl flex items-center justify-center text-6xl shadow-2xl border border-white/20">
                🌪️
              </div>
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-4 border border-dashed border-orange-500/30 rounded-full pointer-events-none"
              />
            </motion.div>

            {/* Title Animation */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="text-center"
            >
              <h1 className="text-4xl font-black text-white tracking-tighter mb-2">
                ATMOS<span className="text-orange-500">TRACK</span>
              </h1>
              <div className="h-1 w-12 bg-orange-500 mx-auto rounded-full mb-4" />
              <p className="text-blue-200/60 text-xs font-bold uppercase tracking-[0.3em] mb-12">
                Atmospheric Intelligence Engine
              </p>
            </motion.div>

            {/* Developer Credit */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 1 }}
              className="absolute bottom-[-100px] flex flex-col items-center gap-2"
            >
              <span className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Architected & Developed by</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-orange-200 to-white font-black text-2xl tracking-tight">
                Saumya Tiwari
              </span>
              <div className="flex items-center gap-1.5 text-emerald-400/80 bg-emerald-400/5 px-3 py-1 rounded-full border border-emerald-400/10">
                <Zap size={10} fill="currentColor" />
                <span className="text-[9px] font-bold uppercase tracking-tighter">System Version 2.4.0 Stable</span>
              </div>
            </motion.div>
          </div>

          {/* Loading Progress Bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/5">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.5, ease: "easeInOut" }}
              className="h-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.5)]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
