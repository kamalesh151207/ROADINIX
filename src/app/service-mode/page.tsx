"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CyberCard from "@/components/ui/CyberCard";

const maintenanceLogs = [
  { date: "2026-05-29", tech: "Ravi Kumar", task: "Brake pad inspection", status: "Completed" },
  { date: "2026-05-28", tech: "Anbu Selvan", task: "Oil change + filter", status: "Completed" },
  { date: "2026-05-27", tech: "Ravi Kumar", task: "Tire rotation & alignment", status: "Completed" },
  { date: "2026-05-26", tech: "Workshop", task: "AC service & refrigerant refill", status: "In Progress" },
];

export default function ServiceModePage() {
  const { serviceModeActive, toggleServiceMode, sensorData } = useAppStore();

  return (
    <DashboardLayout>
      <div className="p-8 lg:p-12 space-y-8 lg:space-y-12">
        <div>
          <h1 className="text-3xl font-black gradient-text tracking-widest">SERVICE MODE</h1>
          <p className="text-slate-500 text-sm font-mono mt-1">Maintenance & diagnostics management</p>
        </div>

        {/* Toggle Card */}
        <CyberCard borderColor={serviceModeActive ? "rgba(245,158,11,0.4)" : "rgba(16,185,129,0.3)"}
          glowColor={serviceModeActive ? "rgba(245,158,11,0.15)" : "rgba(16,185,129,0.15)"}
          className="p-8 text-center" hoverY={0}>
          <AnimatePresence mode="wait">
            {serviceModeActive ? (
              <motion.div key="active" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <motion.div className="text-7xl mb-4" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity }}>⚙️</motion.div>
                <div className="text-3xl font-black text-neon-orange mb-3 tracking-widest animate-pulse">SERVICE MODE ACTIVE</div>
                <p className="text-slate-400 text-sm mb-6 max-w-xl mx-auto">Accident detection is <strong className="text-neon-red">DISABLED</strong>. Emergency dispatch will not trigger automatically.</p>
                <div className="grid grid-cols-3 gap-4 mb-8 max-w-lg mx-auto">
                  {[
                    { icon: "🚨", label: "Crash Detection", status: "DISABLED", color: "#ff0055" },
                    { icon: "🚑", label: "Auto Dispatch", status: "DISABLED", color: "#ff0055" },
                    { icon: "📡", label: "Sensor Monitoring", status: "PASSIVE", color: "#f59e0b" },
                  ].map((item) => (
                    <div key={item.label} className="p-4 rounded-xl bg-dark-700/60 border border-white/5 text-center">
                      <span className="text-2xl">{item.icon}</span>
                      <div className="text-[10px] font-mono mt-2 uppercase tracking-wider font-bold" style={{ color: item.color }}>{item.status}</div>
                      <div className="text-[9px] text-slate-500 mt-1 uppercase tracking-widest font-mono font-medium">{item.label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key="inactive" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="text-7xl mb-4">🛡️</div>
                <div className="text-3xl font-black text-neon-green mb-3 tracking-widest">PROTECTION ACTIVE</div>
                <p className="text-slate-400 text-sm mb-8 max-w-xl mx-auto">All monitoring systems are live. Enable service mode to perform maintenance safely.</p>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            onClick={toggleServiceMode}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="px-12 py-4 rounded-2xl font-black text-sm tracking-widest uppercase transition-all cursor-pointer"
            style={serviceModeActive
              ? { background: "rgba(16,185,129,0.15)", border: "2px solid rgba(16,185,129,0.5)", color: "#10b981", boxShadow: "0 0 30px rgba(16,185,129,0.2)" }
              : { background: "rgba(245,158,11,0.15)", border: "2px solid rgba(245,158,11,0.5)", color: "#f59e0b", boxShadow: "0 0 30px rgba(245,158,11,0.2)" }}>
            {serviceModeActive ? "✅ DEACTIVATE SERVICE MODE" : "⚙️ ACTIVATE SERVICE MODE"}
          </motion.button>
        </CyberCard>

        {/* Diagnostics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
          {[
            { label: "Engine", value: `${sensorData.engineTemp}°C`, status: sensorData.engineTemp < 105 ? "Normal" : "Hot", color: sensorData.engineTemp < 105 ? "#10b981" : "#f59e0b", icon: "🔧" },
            { label: "Fuel", value: `${Math.round(sensorData.fuel)}%`, status: sensorData.fuel > 20 ? "Normal" : "Low", color: sensorData.fuel > 20 ? "#10b981" : "#ff0055", icon: "⛽" },
            { label: "Battery", value: `${Math.round(sensorData.battery)}%`, status: "Normal", color: "#10b981", icon: "🔋" },
            { label: "Tires", value: "32 PSI", status: "Normal", color: "#10b981", icon: "🛞" },
          ].map((item, i) => (
            <CyberCard key={item.label} delay={i * 0.05} borderColor={`${item.color}25`} glowColor={`${item.color}10`} className="p-5 text-center" hoverY={-1}>
              <span className="text-3xl">{item.icon}</span>
              <div className="text-2xl font-black font-mono mt-3" style={{ color: item.color }}>{item.value}</div>
              <div className="text-xs text-slate-500 mt-1 font-mono uppercase tracking-wider">{item.label}</div>
              <div className="mt-3 text-[10px] font-mono px-3 py-1 rounded-full inline-block font-bold" style={{ color: item.color, background: `${item.color}15`, border: `1px solid ${item.color}25` }}>{item.status}</div>
            </CyberCard>
          ))}
        </div>

        {/* Maintenance Log */}
        <CyberCard borderColor="rgba(255, 255, 255, 0.08)" className="p-6">
          <h3 className="text-sm font-bold text-white mb-5 uppercase tracking-wider">Maintenance Log</h3>
          <div className="space-y-3">
            {maintenanceLogs.map((log, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                className="flex items-center gap-5 p-4 rounded-xl bg-dark-700/40 border border-white/5">
                <div className="text-xs font-mono text-slate-500 shrink-0 w-24">{log.date}</div>
                <div className="flex-1">
                  <div className="text-sm text-white font-medium">{log.task}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">Technician: {log.tech}</div>
                </div>
                <span className="text-[10px] font-mono font-bold px-3 py-1.5 rounded-lg"
                  style={{ color: log.status === "Completed" ? "#10b981" : "#f59e0b", background: log.status === "Completed" ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)", border: `1px solid ${log.status === "Completed" ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)"}` }}>
                  {log.status}
                </span>
              </motion.div>
            ))}
          </div>
        </CyberCard>
      </div>
    </DashboardLayout>
  );
}
