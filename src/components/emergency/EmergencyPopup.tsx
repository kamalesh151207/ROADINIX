"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";

export default function EmergencyPopup() {
  const { setEmergencyPopup, setEmergency, addLog, sensorData } = useAppStore();
  const [countdown, setCountdown] = useState(10);
  const [phase, setPhase] = useState<"asking" | "dispatching" | "safe">("asking");
  const circumference = 2 * Math.PI * 45;

  useEffect(() => {
    if (phase !== "asking") return;
    if (countdown <= 0) {
      handleNoResponse();
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, phase]);

  const handleNoResponse = () => {
    setPhase("dispatching");
    setEmergency(true, "Auto-confirmed (no response)");
    addLog({ type: "EMERGENCY", message: "🚨 No response — Auto-confirming accident — Dispatching emergency services", color: "red" });
  };

  const handleAccidentConfirmed = () => {
    setPhase("dispatching");
    setEmergency(true, "Driver confirmed accident");
    addLog({ type: "EMERGENCY", message: "🚨 Driver confirmed accident — Dispatching emergency services", color: "red" });
  };

  const handleFalseAlarm = () => {
    setPhase("safe");
    addLog({ type: "AI", message: "✅ Driver confirmed false alarm (safe) — Emergency cancelled", color: "green" });
    setTimeout(() => setEmergencyPopup(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ backdropFilter: "blur(12px)", background: "rgba(2, 5, 9, 0.85)" }}
    >
      {/* Pulse rings */}
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-neon-red/30"
          style={{ width: 200 + i * 100, height: 200 + i * 100 }}
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
        />
      ))}

      <motion.div
        initial={{ scale: 0.8, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 30 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <div className="glass-card rounded-3xl p-8 text-center" style={{ border: "1px solid rgba(255,0,85,0.4)", boxShadow: "0 0 60px rgba(255,0,85,0.3), 0 0 120px rgba(255,0,85,0.1)" }}>
          {phase === "asking" && (
            <>
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.5, repeat: Infinity }} className="text-6xl mb-4">🚨</motion.div>
              <h2 className="text-2xl font-black text-neon-red mb-1 tracking-wider" style={{ textShadow: "0 0 20px rgba(255,0,85,0.8)" }}>CRASH DETECTED</h2>
              <p className="text-slate-400 text-sm mb-2">AI Confidence: <span className="text-neon-red font-bold">87%</span></p>
              <div className="flex items-center justify-center gap-2 mb-6 text-xs font-mono text-slate-500">
                <span>📍 {sensorData.latitude.toFixed(4)}, {sensorData.longitude.toFixed(4)}</span>
              </div>

              <div className="text-xl font-bold text-white mb-6">Confirm: Has an accident occurred?</div>

              {/* Countdown ring */}
              <div className="relative flex items-center justify-center mb-8">
                <svg width="110" height="110" className="-rotate-90">
                  <circle cx="55" cy="55" r="45" fill="none" stroke="rgba(255,0,85,0.15)" strokeWidth="6" />
                  <circle
                    cx="55" cy="55" r="45" fill="none"
                    stroke="#ff0055" strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - countdown / 10)}
                    style={{ transition: "stroke-dashoffset 1s linear", filter: "drop-shadow(0 0 6px rgba(255,0,85,0.8))" }}
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="text-3xl font-black text-neon-red font-mono">{countdown}</div>
                  <div className="text-[9px] text-slate-500 uppercase tracking-wider">seconds</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleAccidentConfirmed}
                  className="py-4 rounded-2xl font-bold text-lg tracking-wider transition-all animate-pulse"
                  style={{ background: "rgba(255,0,85,0.15)", border: "1px solid rgba(255,0,85,0.5)", color: "#ff0055", boxShadow: "0 0 20px rgba(255,0,85,0.2)" }}>
                  🚨 YES (ACCIDENT)
                </motion.button>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleFalseAlarm}
                  className="py-4 rounded-2xl font-bold text-lg tracking-wider transition-all"
                  style={{ background: "rgba(0,255,136,0.15)", border: "1px solid rgba(0,255,136,0.5)", color: "#00ff88", boxShadow: "0 0 20px rgba(0,255,136,0.2)" }}>
                  ✅ NO (SAFE)
                </motion.button>
              </div>
              <p className="text-xs text-slate-600 mt-4 font-mono">Emergency services auto-dispatch in {countdown}s if no response</p>
            </>
          )}

          {phase === "dispatching" && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="text-5xl mb-4">🚑</div>
              <h2 className="text-xl font-black text-neon-red mb-3">EMERGENCY DISPATCHED</h2>
              <div className="space-y-3 text-left mb-6">
                {["🚑 Ambulance dispatched — ETA 8 min", "🚔 Police unit alerted — ETA 6 min"].map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.3 }}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-neon-red/10 border border-neon-red/20">
                    <span className="text-sm">{s}</span>
                  </motion.div>
                ))}
              </div>
              <button onClick={() => { setEmergencyPopup(false); }} className="w-full py-3 rounded-xl bg-dark-700 border border-white/10 text-slate-300 text-sm hover:bg-dark-600 transition-all">
                Go to Emergency Center →
              </button>
            </motion.div>
          )}

          {phase === "safe" && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="text-5xl mb-4">✅</div>
              <h2 className="text-xl font-black text-neon-green mb-2">SAFE — ALERT CANCELLED</h2>
              <p className="text-slate-400 text-sm">No emergency services dispatched.</p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
