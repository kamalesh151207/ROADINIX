"use client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { motion } from "framer-motion";
import { useAppStore } from "@/store";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { mockTelemetryHistory } from "@/lib/mockData";
import LiveTerminal from "@/components/dashboard/LiveTerminal";
import { translations } from "@/lib/translations";
import CyberCard from "@/components/ui/CyberCard";

function CircularProgress({ value, max = 100, color, size = 80, label }: { value: number; max?: number; color: string; size?: number; label: string }) {
  const r = size * 0.38;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - value / max);
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth={size * 0.08} />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={size * 0.08}
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease", filter: `drop-shadow(0 0 5px ${color})` }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold font-mono" style={{ color }}>{value}%</span>
        </div>
      </div>
      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono text-center">{label}</span>
    </div>
  );
}

export default function DashboardPage() {
  const { sensorData, setEmergencyPopup, serviceModeActive, language } = useAppStore();
  const t = translations[language || "en"];

  const statCards = [
    { key: "vehicle", icon: "🚗", label: t.vehicleStatus, getValue: (d: any) => t.online, sub: t.allNominal, color: "#ff2a85", glow: "rgba(255,42,133,0.2)", badge: t.online },
    { key: "ai", icon: "🧠", label: t.aiConfidence, getValue: (d: any) => `${d.aiConfidence}%`, sub: t.crashProb, color: "#8b5cf6", glow: "rgba(139,92,246,0.2)", badge: t.monitoring },
    { key: "gps", icon: "📍", label: t.gpsSignal, getValue: (d: any) => `${d.gpsSignal}%`, sub: t.satelliteLock, color: "#10b981", glow: "rgba(16,185,129,0.2)", badge: t.locked },
    { key: "emergency", icon: "🚨", label: t.emergencyState, getValue: () => "STANDBY", sub: t.noActiveAlerts, color: "#10b981", glow: "rgba(16,185,129,0.2)", badge: t.safe },
    { key: "battery", icon: "🔋", label: t.batteryHealth, getValue: (d: any) => `${Math.round(d.battery)}%`, sub: t.twelveVolt, color: "#f59e0b", glow: "rgba(245,158,11,0.2)", badge: t.good },
    { key: "sensor", icon: "📡", label: t.sensorHealth, getValue: (d: any) => `${d.sensorHealth}%`, sub: t.sensorsOnline, color: "#ff2a85", glow: "rgba(255,42,133,0.2)", badge: t.nominal },
    { key: "driver", icon: "👤", label: t.driverStatus, getValue: (d: any) => `${d.driverFatigue}%`, sub: t.fatigueLevel, color: (d: any) => d.driverFatigue > 60 ? "#ef4444" : "#10b981", glow: "rgba(16,185,129,0.2)", badge: t.alert },
    { key: "internet", icon: "🌐", label: t.connectivity, getValue: (d: any) => d.internetConnected ? t.online : t.offline, sub: "4G LTE + WiFi", color: "#10b981", glow: "rgba(16,185,129,0.2)", badge: t.strong },
  ];

  return (
    <DashboardLayout>
      <div className="p-8 lg:p-12 space-y-8 lg:space-y-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black gradient-text tracking-widest">{t.commandCenter}</h1>
            <p className="text-slate-500 text-sm font-mono mt-1">{t.realtimeMonitoring}</p>
          </div>
          <div className="flex items-center gap-4">
            {serviceModeActive && (
              <span className="px-3.5 py-2 rounded-xl bg-neon-orange/15 border border-neon-orange/30 text-neon-orange text-xs font-mono font-bold animate-pulse">
                ⚙️ {t.serviceMode}
              </span>
            )}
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
              {t.testEmergency}
            </button>
          </div>
        </motion.div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
          {statCards.map((card, i) => {
            const color = typeof card.color === "function" ? card.color(sensorData) : card.color;
            const value = card.getValue(sensorData);
            return (
              <CyberCard key={card.key} delay={i * 0.05} borderColor={`${color}25`} glowColor={card.glow} hoverY={card.key === "emergency" && serviceModeActive ? 0 : -1.5} className="p-5"
                onClick={card.key === "emergency" && !serviceModeActive ? () => setEmergencyPopup(true) : undefined}>
                <div className="flex items-start justify-between mb-4">
                  <span className="text-3xl">{card.icon}</span>
                  <span className="text-[9px] font-mono px-2.5 py-0.5 rounded-full" style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}>
                    {card.badge}
                  </span>
                </div>
                <div className="text-2xl font-black font-mono" style={{ color, textShadow: `0 0 10px ${color}60` }}>{value}</div>
                <div className="text-xs text-slate-500 mt-1 font-medium">{card.sub}</div>
                <div className="text-[10px] text-slate-600 font-mono mt-2 uppercase tracking-wider">{card.label}</div>
              </CyberCard>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
          {/* Speed Chart */}
          <div className="lg:col-span-2">
            <CyberCard delay={0.4} borderColor="rgba(255, 42, 133, 0.25)" glowColor="rgba(255, 42, 133, 0.1)" className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base font-bold text-neon-cyan">{t.liveTelemetry}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{t.speedTemp}</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-neon-cyan inline-block" />{t.speed}</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-neon-orange inline-block" />{t.engineTemp}</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={mockTelemetryHistory}>
                  <defs>
                    <linearGradient id="speedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff2a85" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ff2a85" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: "#475569", fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#080f1e", border: "1px solid rgba(255,42,133,0.2)", borderRadius: 8, fontSize: 11 }} />
                  <Area type="monotone" dataKey="speed" stroke="#ff2a85" strokeWidth={2.5} fill="url(#speedGrad)" dot={false} />
                  <Area type="monotone" dataKey="engineTemp" stroke="#f59e0b" strokeWidth={2.5} fill="url(#tempGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </CyberCard>
          </div>

          {/* Gauges */}
          <div>
            <CyberCard delay={0.5} borderColor="rgba(139, 92, 246, 0.25)" glowColor="rgba(139, 92, 246, 0.1)" className="p-6 h-full flex flex-col justify-between">
              <h3 className="text-base font-bold text-white mb-4">{t.systemHealth}</h3>
              <div className="grid grid-cols-2 gap-6 flex-1 items-center">
                <CircularProgress value={Math.round(sensorData.battery)} color="#f59e0b" label={t.battery} />
                <CircularProgress value={sensorData.sensorHealth} color="#ff2a85" label={t.sensors} />
                <CircularProgress value={sensorData.gpsSignal} color="#10b981" label={t.gps} />
                <CircularProgress value={Math.min(100, 100 - sensorData.aiConfidence)} color="#8b5cf6" label={t.safety} />
              </div>
            </CyberCard>
          </div>
        </div>

        {/* Fuel + Live Ticker + Terminal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
          {/* Fuel */}
          <div>
            <CyberCard delay={0.55} borderColor="rgba(16, 185, 129, 0.25)" glowColor="rgba(16, 185, 129, 0.1)" className="p-6">
              <h3 className="text-base font-bold text-white mb-4">{t.fuelLevel}</h3>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-4xl">⛽</span>
                <span className="text-4xl font-black text-neon-green font-mono">{Math.round(sensorData.fuel)}%</span>
              </div>
              <div className="w-full bg-dark-700 rounded-full h-3.5 overflow-hidden">
                <motion.div className="h-full rounded-full" style={{ background: "linear-gradient(90deg, #ff0055, #f59e0b, #10b981)" }}
                  animate={{ width: `${sensorData.fuel}%` }} transition={{ duration: 1 }} />
              </div>
              <p className="text-xs text-slate-500 mt-3 font-mono">{t.estRange}: {Math.round(sensorData.fuel * 8)} km</p>
            </CyberCard>
          </div>

          {/* Live stats ticker */}
          <div>
            <CyberCard delay={0.6} borderColor="rgba(255, 42, 133, 0.25)" glowColor="rgba(255, 42, 133, 0.1)" className="p-6">
              <h3 className="text-base font-bold text-neon-cyan mb-4">{t.telemetryFeed}</h3>
              <div className="space-y-4">
                {[
                  { label: t.speed, value: `${sensorData.speed} km/h`, icon: "⚡", color: "#ff2a85" },
                  { label: t.engineTemp, value: `${sensorData.engineTemp}°C`, icon: "🌡️", color: "#f59e0b" },
                  { label: t.shock, value: `${sensorData.shock}g`, icon: "💥", color: sensorData.shock > 0.3 ? "#ef4444" : "#10b981" },
                  { label: t.driverFatigue, value: `${sensorData.driverFatigue}%`, icon: "😴", color: sensorData.driverFatigue > 60 ? "#f59e0b" : "#10b981" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{item.icon}</span>
                      <span className="text-xs text-slate-400 font-medium">{item.label}</span>
                    </div>
                    <span className="text-sm font-mono font-bold" style={{ color: item.color }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </CyberCard>
          </div>

          {/* Terminal */}
          <div className="h-full">
            <CyberCard delay={0.65} borderColor="rgba(139, 92, 246, 0.25)" glowColor="rgba(139, 92, 246, 0.1)" className="p-5 h-full">
              <LiveTerminal maxLines={8} />
            </CyberCard>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
