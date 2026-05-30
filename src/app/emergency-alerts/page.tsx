"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CyberCard from "@/components/ui/CyberCard";

export default function EmergencyAlertsPage() {
  const { emergencyActive, setEmergency, sensorData, addLog, setEmergencyPopup, serviceModeActive } = useAppStore();
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  useEffect(() => {
    let t: NodeJS.Timeout;
    if (emergencyActive) {
      t = setInterval(() => {
        setSecondsElapsed((s) => s + 1);
      }, 1000);
    } else {
      setSecondsElapsed(0);
    }
    return () => clearInterval(t);
  }, [emergencyActive]);

  // Dynamic dispatch units calculations
  const getAmbEta = () => Math.max(1, 8 - Math.floor(secondsElapsed / 20));
  const getAmbDist = () => Math.max(0.2, 3.2 - secondsElapsed * 0.015).toFixed(1);
  const getPolEta = () => Math.max(1, 6 - Math.floor(secondsElapsed / 24));
  const getPolDist = () => Math.max(0.1, 2.1 - secondsElapsed * 0.012).toFixed(1);
  const getFireEta = () => Math.max(1, 12 - Math.floor(secondsElapsed / 18));
  const getFireDist = () => Math.max(0.3, 5.8 - secondsElapsed * 0.02).toFixed(1);

  const dispatchUnits = [
    { id: "amb", icon: "🚑", name: "Ambulance", unit: "AMB-7", eta: `${getAmbEta()} min`, status: "En Route", color: "#ff0055", distance: `${getAmbDist()} km` },
    { id: "pol", icon: "🚔", name: "Police Unit", unit: "PCU-12", eta: `${getPolEta()} min`, status: "En Route", color: "#00f5ff", distance: `${getPolDist()} km` },
    { id: "fire", icon: "🚒", name: "Fire Engine", unit: "FE-3", eta: `${getFireEta()} min`, status: sensorData.fire ? "En Route" : "Standby", color: "#f59e0b", distance: `${getFireDist()} km` },
  ];

  // Dynamic timeline construction
  const getTimeline = () => {
    if (!emergencyActive) {
      return [
        { time: "--:--:--", event: "System Standby", detail: "Ready to monitor crash triggers", color: "#10b981", done: true }
      ];
    }

    const baseTime = new Date(Date.now() - secondsElapsed * 1000);
    const formatTime = (offsetSec: number) => {
      const d = new Date(baseTime.getTime() + offsetSec * 1000);
      return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    };

    const list = [
      { time: formatTime(0), event: "Crash Detected", detail: `AI confidence ${sensorData.aiConfidence}% — Shock ${sensorData.shock}g`, color: "#ff0055", done: true }
    ];

    if (secondsElapsed >= 3) {
      list.push({ time: formatTime(3), event: "Emergency Popup", detail: "Driver prompted — Checking safety status", color: "#f59e0b", done: true });
    }
    if (secondsElapsed >= 10) {
      list.push({ time: formatTime(10), event: "Incident Confirmed", detail: "Response protocol activated", color: "#ff0055", done: true });
      list.push({ time: formatTime(11), event: "Ambulance Dispatched", detail: `AMB-7 en route — ETA ${getAmbEta()} min`, color: "#10b981", done: true });
      list.push({ time: formatTime(11), event: "Police Dispatched", detail: `PCU-12 en route — ETA ${getPolEta()} min`, color: "#ff2a85", done: true });
    }
    if (sensorData.fire && secondsElapsed >= 13) {
      list.push({ time: formatTime(13), event: "Fire Engine Dispatched", detail: `FE-3 en route — ETA ${getFireEta()} min (smoke/fire active)`, color: "#f59e0b", done: true });
    }
    
    // Future estimation
    const minEta = Math.min(getAmbEta(), getPolEta(), sensorData.fire ? getFireEta() : 99);
    list.push({
      time: formatTime(secondsElapsed + minEta * 60),
      event: "First Responders Arrive",
      detail: `Estimated arrival at location`,
      color: "#8b5cf6",
      done: secondsElapsed > 180
    });

    return list;
  };

  const dynamicTimeline = getTimeline();

  const handleClear = () => {
    setEmergency(false);
    addLog({ type: "EMERGENCY", message: "✅ Emergency status CLEARED manually", color: "green" });
  };

  return (
    <DashboardLayout>
      <div className="p-8 lg:p-12 space-y-8 lg:space-y-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black gradient-text tracking-widest">EMERGENCY DISPATCH</h1>
            <p className="text-slate-500 text-sm font-mono mt-1">Real-time emergency coordination center</p>
          </div>
          <div className="flex gap-4">
            <button
              disabled={serviceModeActive}
              onClick={() => setEmergencyPopup(true)}
              className={`px-5 py-2.5 rounded-xl text-xs font-mono font-bold tracking-widest transition-all ${
                serviceModeActive
                  ? "opacity-40 cursor-not-allowed border-slate-200 text-slate-400 bg-slate-100/50 shadow-none pointer-events-none"
                  : "hover:scale-105 cursor-pointer"
              }`}
              style={serviceModeActive ? { border: "1px solid rgba(0,0,0,0.1)" } : { background: "rgba(255,0,85,0.15)", border: "1px solid rgba(255,0,85,0.4)", color: "#ff0055", boxShadow: "0 0 15px rgba(255,0,85,0.2)" }}
              title={serviceModeActive ? "Emergency triggers disabled in Service Mode" : undefined}
            >
              🚨 TRIGGER CRASH
            </button>
            {emergencyActive && (
              <button onClick={handleClear}
                className="px-5 py-2.5 rounded-xl text-xs font-mono font-bold tracking-widest transition-all cursor-pointer"
                style={{ background: "rgba(0,255,136,0.15)", border: "1px solid rgba(0,255,136,0.4)", color: "#00ff88", boxShadow: "0 0 15px rgba(0,255,136,0.2)" }}>
                ✅ CLEAR EMERGENCY
              </button>
            )}
          </div>
        </div>

        {/* Status banner */}
        <AnimatePresence>
          {emergencyActive && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="rounded-2xl p-5 flex items-center gap-5"
              style={{ background: "rgba(255,0,85,0.15)", border: "1px solid rgba(255,0,85,0.4)", boxShadow: "0 0 35px rgba(255,0,85,0.25)" }}>
              <motion.span className="text-4xl" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>🚨</motion.span>
              <div>
                <div className="font-bold text-neon-red text-lg tracking-widest uppercase">EMERGENCY ACTIVE ({secondsElapsed}s)</div>
                <div className="text-xs text-slate-400 font-mono mt-1">Location: {sensorData.latitude.toFixed(4)}, {sensorData.longitude.toFixed(4)} · AI Confidence: {sensorData.aiConfidence}%</div>
              </div>
              <div className="ml-auto text-right">
                <div className="text-[10px] text-slate-500 font-mono">Incident Protocol ID</div>
                <div className="text-neon-cyan font-mono font-bold text-sm">SOS-{Date.now().toString().slice(-6)}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dispatch Units */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {dispatchUnits.map((unit, i) => {
            const isActive = emergencyActive && (unit.id !== "fire" || sensorData.fire);
            return (
              <CyberCard key={unit.id} delay={i * 0.1}
                borderColor={isActive ? `${unit.color}50` : "rgba(255,255,255,0.06)"}
                glowColor={isActive ? `${unit.color}20` : "rgba(255,255,255,0.02)"}
                className="p-6">
                <div className="flex items-start justify-between mb-5">
                  <span className="text-4xl">{unit.icon}</span>
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full font-bold" style={{
                    background: `${unit.color}15`,
                    color: unit.color,
                    border: `1px solid ${unit.color}30`
                  }}>
                    {isActive ? "🔴 EN ROUTE" : "⚪ STANDBY"}
                  </span>
                </div>
                <div className="font-bold text-white text-lg">{unit.name}</div>
                <div className="text-xs text-slate-500 font-mono mb-5">Unit: {unit.unit}</div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 rounded-xl bg-dark-700/60 border border-white/5">
                    <div className="text-sm font-bold font-mono" style={{ color: unit.color }}>{isActive ? unit.eta : "—"}</div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">ETA</div>
                  </div>
                  <div className="p-3 rounded-xl bg-dark-700/60 border border-white/5">
                    <div className="text-sm font-bold font-mono" style={{ color: unit.color }}>{isActive ? unit.distance : "—"}</div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">Distance</div>
                  </div>
                </div>
                {unit.id === "fire" && !sensorData.fire && (
                  <div className="mt-4 text-[10px] text-slate-600 font-mono text-center">Dispatched only when fire/smoke detected</div>
                )}
              </CyberCard>
            );
          })}
        </div>

        {/* Emergency Timeline */}
        <CyberCard borderColor="rgba(255, 42, 133, 0.25)" glowColor="rgba(255, 42, 133, 0.1)" className="p-8">
          <h3 className="text-base font-bold text-white mb-6">Emergency Timeline</h3>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-neon-red/60 to-transparent" />
            <div className="space-y-6">
              {dynamicTimeline.map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-5 pl-8 relative">
                  <div className="absolute left-2.5 top-1.5 w-3 h-3 rounded-full border-2"
                    style={{ borderColor: item.color, background: item.done ? item.color : "transparent",
                      boxShadow: item.done ? `0 0 8px ${item.color}` : "none" }} />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs font-mono text-slate-500">{item.time}</span>
                      <span className="text-sm font-bold" style={{ color: item.done ? item.color : "#475569" }}>{item.event}</span>
                      {!item.done && <span className="text-[10px] text-slate-500 font-mono">(pending)</span>}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-mono">{item.detail}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </CyberCard>
      </div>
    </DashboardLayout>
  );
}
