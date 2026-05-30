"use client";
import { motion } from "framer-motion";
import { useAppStore } from "@/store";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";
import { mockTelemetryHistory } from "@/lib/mockData";
import CyberCard from "@/components/ui/CyberCard";

const radarData = [
  { factor: "Speed Drop", value: 72 },
  { factor: "Shock", value: 45 },
  { factor: "Fire Risk", value: 12 },
  { factor: "Smoke", value: 18 },
  { factor: "Tilt", value: 30 },
  { factor: "Fatigue", value: 55 },
];

export default function AIAnalyticsPage() {
  const { sensorData, setEmergencyPopup, serviceModeActive } = useAppStore();

  return (
    <DashboardLayout>
      <div className="p-8 lg:p-12 space-y-8 lg:space-y-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black gradient-text tracking-widest">AI ANALYTICS</h1>
            <p className="text-slate-500 text-sm font-mono mt-1">Crash detection & prediction engine</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neon-purple/35" style={{ background: "rgba(139,92,246,0.1)" }}>
            <div className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
            <span className="text-xs font-mono text-purple-300 font-bold tracking-widest uppercase">AI ENGINE ACTIVE</span>
          </div>
        </div>

        {/* AI Confidence Meter */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          <CyberCard borderColor="rgba(139,92,246,0.35)" glowColor="rgba(139,92,246,0.15)" className="p-6 flex flex-col items-center justify-center" hoverY={-1.5}>
            <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider mb-5">Crash Confidence</h3>
            <div className="relative" style={{ width: 140, height: 140 }}>
              <svg width="140" height="140" className="-rotate-90">
                <circle cx="70" cy="70" r="55" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="10" />
                <circle cx="70" cy="70" r="55" fill="none" stroke="#8b5cf6" strokeWidth="10"
                  strokeDasharray={2 * Math.PI * 55}
                  strokeDashoffset={2 * Math.PI * 55 * (1 - sensorData.aiConfidence / 100)}
                  strokeLinecap="round"
                  style={{ transition: "stroke-dashoffset 1s ease", filter: "drop-shadow(0 0 8px #8b5cf6)" }} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-purple-300 font-mono">{sensorData.aiConfidence}%</span>
                <span className="text-[10px] text-slate-500 font-mono uppercase mt-0.5">confidence</span>
              </div>
            </div>
            <div className="mt-4 text-center">
              <div className={`text-sm font-black tracking-widest font-mono ${sensorData.aiConfidence < 50 ? "text-neon-green" : sensorData.aiConfidence < 75 ? "text-neon-orange" : "text-neon-red"}`}>
                {sensorData.aiConfidence < 50 ? "✅ LOW RISK" : sensorData.aiConfidence < 75 ? "⚠️ MODERATE" : "🚨 HIGH RISK"}
              </div>
            </div>
          </CyberCard>

          {/* Risk Radar */}
          <CyberCard borderColor="rgba(139,92,246,0.25)" glowColor="rgba(139,92,246,0.1)" className="p-6" hoverY={-1.5}>
            <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider mb-4">Risk Factors Radar</h3>
            <div className="h-[200px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.05)" />
                  <PolarAngleAxis dataKey="factor" tick={{ fill: "#64748b", fontSize: 9 }} />
                  <Radar name="Risk" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CyberCard>

          {/* Risk breakdown */}
          <CyberCard borderColor="rgba(139,92,246,0.25)" glowColor="rgba(139,92,246,0.1)" className="p-6" hoverY={-1.5}>
            <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider mb-4">Risk Breakdown</h3>
            <div className="space-y-4">
              {[
                { label: "Speed Drop Risk", value: 72, color: "#f59e0b" },
                { label: "Shock Impact", value: Math.round(sensorData.shock * 200), color: "#ff0055" },
                { label: "Fire Risk", value: sensorData.fire ? 100 : 5, color: "#f59e0b" },
                { label: "Smoke Level", value: Math.round(sensorData.smoke * 100), color: "#f59e0b" },
                { label: "Tilt Rollover", value: Math.min(100, Math.round(Math.abs(sensorData.tiltAngle) * 3)), color: "#8b5cf6" },
                { label: "Driver Fatigue", value: sensorData.driverFatigue, color: "#ff2a85" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between mb-1 text-[11px] font-mono">
                    <span className="text-slate-400">{item.label}</span>
                    <span className="font-bold" style={{ color: item.color }}>{item.value}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-dark-700 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full" style={{ background: item.color, width: `${item.value}%` }}
                      animate={{ width: `${item.value}%` }} transition={{ duration: 1 }} />
                  </div>
                </div>
              ))}
            </div>
          </CyberCard>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          <CyberCard borderColor="rgba(139,92,246,0.25)" glowColor="rgba(139,92,246,0.1)" className="p-6">
            <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider mb-4">Shock Force History</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={mockTelemetryHistory}>
                <defs>
                  <linearGradient id="shockGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 9 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 9 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "#080f1e", border: "1px solid rgba(139,92,246,0.2)", borderRadius: 8, fontSize: 10 }} />
                <Area type="monotone" dataKey="shock" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#shockGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CyberCard>

          <CyberCard borderColor="rgba(139,92,246,0.25)" glowColor="rgba(139,92,246,0.1)" className="p-6">
            <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider mb-4">AI Detection Log</h3>
            <div className="space-y-3">
              {[
                { time: "23:01:22", event: "Speed anomaly detected", severity: "LOW", color: "#10b981" },
                { time: "23:02:45", event: "Shock spike 0.38g recorded", severity: "MED", color: "#f59e0b" },
                { time: "23:05:10", event: "Fatigue index rising", severity: "MED", color: "#f59e0b" },
                { time: "23:08:33", event: "All sensors nominal", severity: "OK", color: "#10b981" },
                { time: "23:10:00", event: "AI monitoring checkpoint", severity: "INFO", color: "#ff2a85" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-dark-700/40 border border-white/5 last:border-0 last:pb-0">
                  <span className="text-[10px] font-mono text-slate-500 shrink-0">{item.time}</span>
                  <span className="flex-1 text-xs text-slate-300 font-medium">{item.event}</span>
                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded" style={{ color: item.color, background: `${item.color}15` }}>{item.severity}</span>
                </div>
              ))}
            </div>
          </CyberCard>
        </div>

        {/* Service mode warning */}
        {serviceModeActive && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="p-5 rounded-xl flex items-center gap-4 border border-neon-orange/30"
            style={{ background: "rgba(245,158,11,0.1)" }}>
            <span className="text-3xl">⚙️</span>
            <div>
              <div className="font-bold text-neon-orange uppercase tracking-wider text-sm">SERVICE MODE ACTIVE</div>
              <div className="text-xs text-slate-400 mt-0.5">AI crash detection is currently disabled. Enable monitoring in Settings.</div>
            </div>
          </motion.div>
        )}

        {/* Test button */}
        <div className="flex justify-center">
          <button
            disabled={serviceModeActive}
            onClick={() => setEmergencyPopup(true)}
            className={`px-8 py-3.5 rounded-2xl font-black tracking-widest text-sm transition-all ${
              serviceModeActive
                ? "opacity-40 cursor-not-allowed border-slate-200 text-slate-400 bg-slate-100/50 shadow-none pointer-events-none"
                : "hover:scale-105 cursor-pointer"
            }`}
            style={serviceModeActive ? { border: "1px solid rgba(0,0,0,0.1)" } : { background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.4)", color: "#8b5cf6", boxShadow: "0 0 20px rgba(139,92,246,0.2)" }}
            title={serviceModeActive ? "Emergency simulation disabled in Service Mode" : undefined}
          >
            🧠 SIMULATE CRASH DETECTION
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
