"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis } from "recharts";
import { mockTelemetryHistory } from "@/lib/mockData";
import CyberCard from "@/components/ui/CyberCard";

function SensorGauge({ label, value, max, unit, color, icon }: { label: string; value: number; max: number; unit: string; color: string; icon: string }) {
  const pct = Math.min(100, (value / max) * 100);
  const r = 40;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  return (
    <CyberCard borderColor={`${color}25`} glowColor={`${color}15`} className="p-5 flex flex-col items-center gap-3" hoverY={-1.5}>
      <span className="text-3xl">{icon}</span>
      <div className="relative" style={{ width: 90, height: 90 }}>
        <svg width="90" height="90" className="-rotate-90">
          <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth={7} />
          <circle cx="45" cy="45" r={r} fill="none" stroke={color} strokeWidth={7}
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease", filter: `drop-shadow(0 0 5px ${color})` }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-black font-mono" style={{ color }}>{value}</span>
          <span className="text-[9px] text-slate-500 font-mono">{unit}</span>
        </div>
      </div>
      <span className="text-xs text-slate-400 text-center font-mono uppercase tracking-wider">{label}</span>
    </CyberCard>
  );
}

export default function VehicleMonitoringPage() {
  const { vehicleType, setVehicleType, sensorData } = useAppStore();
  const [mode, setMode] = useState<"Car" | "Bike">(vehicleType as "Car" | "Bike");

  const handleSwitch = (t: "Car" | "Bike") => {
    setMode(t);
    setVehicleType(t);
  };

  const isFlOk = sensorData.tirePressure.fl >= 28 && sensorData.tirePressure.fl <= 35;
  const isFrOk = sensorData.tirePressure.fr >= 28 && sensorData.tirePressure.fr <= 35;
  const isRlOk = sensorData.tirePressure.rl >= 28 && sensorData.tirePressure.rl <= 35;
  const isRrOk = sensorData.tirePressure.rr >= 28 && sensorData.tirePressure.rr <= 35;
  
  const flColor = isFlOk ? "#10b981" : "#ef4444";
  const frColor = isFrOk ? "#10b981" : "#ef4444";
  const rlColor = isRlOk ? "#10b981" : "#ef4444";
  const rrColor = isRrOk ? "#10b981" : "#ef4444";
  const engineColor = sensorData.engineTemp < 105 ? "#10b981" : "#ef4444";
  const engineAlert = sensorData.engineTemp >= 105;
  const fireColor = !sensorData.fire && sensorData.smoke < 0.1 ? "#10b981" : "#ef4444";

  return (
    <DashboardLayout>
      <div className="p-8 lg:p-12 space-y-8 lg:space-y-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black gradient-text tracking-widest">VEHICLE TELEMETRY</h1>
            <p className="text-slate-500 text-sm font-mono mt-1">Interactive wireframe & diagnostics console</p>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-dark-800/80 border border-white/10">
            {(["Car", "Bike"] as const).map((t) => (
              <motion.button key={t} onClick={() => handleSwitch(t)} whileTap={{ scale: 0.96 }}
                className="px-5 py-2.5 rounded-lg text-sm font-bold transition-all cursor-pointer"
                style={mode === t
                  ? { background: "rgba(255,42,133,0.15)", border: "1px solid rgba(255,42,133,0.4)", color: "#ff2a85" }
                  : { color: "#64748b" }}>
                {t === "Car" ? "🚗" : "🏍️"} {t}
              </motion.button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={mode} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            {mode === "Car" ? (
              <div className="space-y-8 lg:space-y-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
                  <SensorGauge label="Speed" value={sensorData.speed} max={200} unit="km/h" color="#ff2a85" icon="⚡" />
                  <SensorGauge label="Engine Temp" value={sensorData.engineTemp} max={150} unit="°C" color="#f59e0b" icon="🌡️" />
                  <SensorGauge label="Fuel Level" value={Math.round(sensorData.fuel)} max={100} unit="%" color="#10b981" icon="⛽" />
                  <SensorGauge label="Shock Force" value={Math.round(sensorData.shock * 100)} max={100} unit="g×100" color={sensorData.shock > 0.3 ? "#ef4444" : "#10b981"} icon="💥" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
                  <div className="space-y-8">
                    <CyberCard borderColor="rgba(239, 68, 68, 0.3)" glowColor="rgba(239, 68, 68, 0.15)" className="p-6">
                      <h3 className="text-sm font-bold text-neon-red mb-4">🔥 Fire & Smoke Detection</h3>
                      <div className="space-y-5">
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-xs text-slate-400">Fire Sensor</span>
                            <span className={`text-xs font-mono font-bold ${sensorData.fire ? "text-neon-red animate-pulse" : "text-neon-green"}`}>
                              {sensorData.fire ? "⚠️ DETECTED" : "✅ CLEAR"}
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-dark-700 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-1000 ${sensorData.fire ? "bg-neon-red w-full" : "bg-neon-green w-1/12"}`} />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-xs text-slate-400">Smoke Level</span>
                            <span className="text-xs font-mono text-neon-orange">{(sensorData.smoke * 1000).toFixed(0)} ppm</span>
                          </div>
                          <div className="w-full h-2.5 bg-dark-700 rounded-full overflow-hidden">
                            <motion.div className="h-full rounded-full bg-gradient-to-r from-neon-green to-neon-orange"
                              animate={{ width: `${sensorData.smoke * 100}%` }} />
                          </div>
                        </div>
                      </div>
                    </CyberCard>

                    <CyberCard borderColor="rgba(255, 255, 255, 0.08)" glowColor="rgba(255, 255, 255, 0.03)" className="p-6">
                      <h3 className="text-sm font-bold text-white mb-4">🛞 Tire Pressure (PSI)</h3>
                      <div className="grid grid-cols-2 gap-4">
                        {Object.entries(sensorData.tirePressure).map(([pos, val]) => {
                          const labels: Record<string, string> = { fl: "Front Left", fr: "Front Right", rl: "Rear Left", rr: "Rear Right" };
                          const ok = val >= 28 && val <= 35;
                          return (
                            <div key={pos} className="p-3.5 rounded-xl text-center" style={{ background: `${ok ? "rgba(16,185,129," : "rgba(239,68,68,"}0.08)`, border: `1px solid ${ok ? "rgba(16,185,129," : "rgba(239,68,68,"}0.2)` }}>
                              <div className="text-xl font-black font-mono" style={{ color: ok ? "#10b981" : "#ef4444" }}>{val}</div>
                              <div className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-wider">{labels[pos]}</div>
                            </div>
                          );
                        })}
                      </div>
                    </CyberCard>
                  </div>

                  <CyberCard borderColor="rgba(255, 42, 133, 0.25)" glowColor="rgba(255, 42, 133, 0.1)" className="p-6 flex flex-col items-center justify-center min-h-[380px]">
                    <h3 className="text-xs font-mono text-slate-500 mb-6 tracking-widest uppercase">Live Wireframe Diagnostics</h3>
                    <div className="relative w-full flex justify-center">
                      <svg viewBox="0 0 200 400" className="w-40 h-80 drop-shadow-[0_0_15px_rgba(255,42,133,0.05)]">
                        <path d="M 100 20 C 70 20, 55 45, 55 90 C 55 140, 48 190, 48 240 C 48 290, 52 340, 55 375 C 55 385, 65 395, 100 395 C 135 395, 145 385, 145 375 C 145 340, 152 290, 152 240 C 152 190, 145 140, 145 90 C 145 45, 130 20, 100 20 Z" 
                          fill="none" stroke="rgba(255, 42, 133, 0.25)" strokeWidth="2.5" />
                        <path d="M 68 110 Q 100 95 132 110" fill="none" stroke="rgba(255, 42, 133, 0.2)" strokeWidth="2" />
                        <path d="M 68 110 L 75 145 L 125 145 L 132 110" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="1.5" />
                        <path d="M 52 370 L 148 370" fill="none" stroke="rgba(255, 42, 133, 0.3)" strokeWidth="3" />
                        <circle cx="48" cy="90" r="10" fill={flColor} opacity={isFlOk ? "0.1" : "0.25"} className={!isFlOk ? "animate-ping" : ""} />
                        <circle cx="48" cy="90" r="4.5" fill={flColor} />
                        <circle cx="152" cy="90" r="10" fill={frColor} opacity={isFrOk ? "0.1" : "0.25"} className={!isFrOk ? "animate-ping" : ""} />
                        <circle cx="152" cy="90" r="4.5" fill={frColor} />
                        <circle cx="48" cy="310" r="10" fill={rlColor} opacity={isRlOk ? "0.1" : "0.25"} className={!isRlOk ? "animate-ping" : ""} />
                        <circle cx="48" cy="310" r="4.5" fill={rlColor} />
                        <circle cx="152" cy="310" r="10" fill={rrColor} opacity={isRrOk ? "0.1" : "0.25"} className={!isRrOk ? "animate-ping" : ""} />
                        <circle cx="152" cy="310" r="4.5" fill={rrColor} />
                        <circle cx="100" cy="65" r="14" fill={engineColor} opacity={!engineAlert ? "0.1" : "0.3"} className={engineAlert ? "animate-ping" : ""} />
                        <circle cx="100" cy="65" r="5" fill={engineColor} />
                        {(sensorData.fire || sensorData.smoke > 0.08) && (
                          <>
                            <circle cx="100" cy="180" r="22" fill={fireColor} opacity="0.3" className="animate-ping" />
                            <circle cx="100" cy="180" r="8" fill={fireColor} />
                          </>
                        )}
                      </svg>
                    </div>
                  </CyberCard>

                  <CyberCard borderColor="rgba(139, 92, 246, 0.25)" glowColor="rgba(139, 92, 246, 0.1)" className="p-6">
                    <h3 className="text-sm font-bold text-neon-cyan mb-4">Speed History</h3>
                    <div className="h-[240px] flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={mockTelemetryHistory.slice(-15)}>
                          <defs>
                            <linearGradient id="speedArea" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ff2a85" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#ff2a85" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 9 }} tickLine={false} axisLine={false} />
                          <YAxis tick={{ fill: "#475569", fontSize: 9 }} tickLine={false} axisLine={false} />
                          <Tooltip contentStyle={{ background: "#0b0716", border: "1px solid rgba(255,42,133,0.3)", borderRadius: 8, fontSize: 10 }} />
                          <Area type="monotone" dataKey="speed" stroke="#ff2a85" strokeWidth={2} fill="url(#speedArea)" dot={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CyberCard>
                </div>
              </div>
            ) : (
              <div className="space-y-8 lg:space-y-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
                  <SensorGauge label="Speed" value={sensorData.speed} max={180} unit="km/h" color="#ff2a85" icon="⚡" />
                  <SensorGauge label="Shock Force" value={Math.round(sensorData.shock * 100)} max={100} unit="g×100" color={sensorData.shock > 0.3 ? "#ef4444" : "#10b981"} icon="💥" />
                  <SensorGauge label="Tilt Angle" value={Math.round(Math.abs(sensorData.tiltAngle))} max={45} unit="deg" color={Math.abs(sensorData.tiltAngle) > 30 ? "#ef4444" : "#f59e0b"} icon="↗️" />
                  <CyberCard borderColor={sensorData.helmet ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)"} glowColor={sensorData.helmet ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)"} className="p-5 flex flex-col items-center justify-center gap-3">
                    <span className="text-5xl">{sensorData.helmet ? "⛑️" : "❌"}</span>
                    <div className="text-center mt-2">
                      <div className={`text-lg font-black font-mono ${sensorData.helmet ? "text-neon-green" : "text-neon-red"}`}>
                        {sensorData.helmet ? "DETECTED" : "NOT FOUND"}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider mt-1">Helmet Sensor</div>
                    </div>
                  </CyberCard>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
                  <CyberCard borderColor="rgba(255, 255, 255, 0.08)" className="p-6">
                    <h3 className="text-sm font-bold text-white mb-4">Bike Telemetry Overview</h3>
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="p-3.5 bg-dark-700/40 border border-white/5 rounded-xl">
                        <div className="text-2xl font-black text-neon-cyan font-mono">{sensorData.speed} <span className="text-xs">km/h</span></div>
                        <div className="text-[10px] text-slate-500 font-mono uppercase mt-1">Current Speed</div>
                      </div>
                      <div className="p-3.5 bg-dark-700/40 border border-white/5 rounded-xl">
                        <div className="text-2xl font-black text-neon-green font-mono">{sensorData.tiltAngle.toFixed(0)}°</div>
                        <div className="text-[10px] text-slate-500 font-mono uppercase mt-1">Tilt Angle</div>
                      </div>
                      <div className="p-3.5 bg-dark-700/40 border border-white/5 rounded-xl">
                        <div className="text-2xl font-black text-neon-orange font-mono">{sensorData.shock}g</div>
                        <div className="text-[10px] text-slate-500 font-mono uppercase mt-1">Shock Level</div>
                      </div>
                      <div className="p-3.5 bg-dark-700/40 border border-white/5 rounded-xl">
                        <div className={`text-2xl font-black font-mono ${sensorData.helmet ? "text-neon-green" : "text-neon-red"}`}>
                          {sensorData.helmet ? "ON" : "OFF"}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono uppercase mt-1">Helmet Status</div>
                      </div>
                    </div>
                  </CyberCard>

                  <CyberCard borderColor="rgba(255, 42, 133, 0.25)" glowColor="rgba(255, 42, 133, 0.1)" className="p-6 flex flex-col items-center justify-center min-h-[380px]">
                    <h3 className="text-xs font-mono text-slate-500 mb-6 tracking-widest uppercase">Live Motorcycle Diagnostics</h3>
                    <div className="relative w-full flex justify-center">
                      <svg viewBox="0 0 200 200" className="w-56 h-56 drop-shadow-[0_0_15px_rgba(255,42,133,0.05)]">
                        <circle cx="50" cy="130" r="25" fill="none" stroke="rgba(255, 42, 133, 0.25)" strokeWidth="2" />
                        <circle cx="50" cy="130" r="5" fill="none" stroke="rgba(255, 42, 133, 0.25)" strokeWidth="1.5" />
                        <circle cx="150" cy="130" r="25" fill="none" stroke="rgba(255, 42, 133, 0.25)" strokeWidth="2" />
                        <circle cx="150" cy="130" r="5" fill="none" stroke="rgba(255, 42, 133, 0.25)" strokeWidth="1.5" />
                        <path d="M 50 130 L 80 80 L 120 80 L 150 130 L 110 110 L 80 130 Z" fill="none" stroke="rgba(255, 42, 133, 0.2)" strokeWidth="2.5" />
                        <path d="M 50 130 L 75 60 L 95 60" fill="none" stroke="rgba(255, 42, 133, 0.2)" strokeWidth="2" />
                        <path d="M 95 80 L 130 65 L 145 80" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="2" />
                        <circle cx="50" cy="130" r="8" fill="#10b981" opacity="0.15" />
                        <circle cx="50" cy="130" r="3" fill="#10b981" />
                        <circle cx="150" cy="130" r="8" fill="#10b981" opacity="0.15" />
                        <circle cx="150" cy="130" r="3" fill="#10b981" />
                        <circle cx="100" cy="100" r="12" fill={Math.abs(sensorData.tiltAngle) > 30 ? "#ef4444" : "#f59e0b"} opacity="0.2" className={Math.abs(sensorData.tiltAngle) > 30 ? "animate-ping" : ""} />
                        <circle cx="100" cy="100" r="4.5" fill={Math.abs(sensorData.tiltAngle) > 30 ? "#ef4444" : "#f59e0b"} />
                        <circle cx="85" cy="45" r="12" fill={sensorData.helmet ? "#10b981" : "#ef4444"} opacity="0.2" className={!sensorData.helmet ? "animate-ping" : ""} />
                        <circle cx="85" cy="45" r="4.5" fill={sensorData.helmet ? "#10b981" : "#ef4444"} />
                      </svg>
                    </div>
                  </CyberCard>

                  <CyberCard borderColor="rgba(139, 92, 246, 0.25)" glowColor="rgba(139, 92, 246, 0.1)" className="p-6">
                    <h3 className="text-sm font-bold text-neon-cyan mb-4">Diagnostic Logs</h3>
                    <div className="space-y-4 font-mono text-xs text-slate-400">
                      <div className="flex justify-between py-1 border-b border-white/5">
                        <span>Speed Status</span>
                        <span className="text-neon-green">NOMINAL</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-white/5">
                        <span>Roll Angle</span>
                        <span style={{ color: Math.abs(sensorData.tiltAngle) > 30 ? "#ef4444" : "#10b981" }}>
                          {Math.abs(sensorData.tiltAngle) > 30 ? "WARNING" : "SAFE"}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-white/5">
                        <span>Helmet lock</span>
                        <span style={{ color: sensorData.helmet ? "#10b981" : "#ef4444" }}>
                          {sensorData.helmet ? "SECURED" : "MISSING"}
                        </span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span>System Shock</span>
                        <span style={{ color: sensorData.shock > 0.3 ? "#ef4444" : "#10b981" }}>
                          {sensorData.shock > 0.3 ? "IMPACT" : "NOMINAL"}
                        </span>
                      </div>
                    </div>
                  </CyberCard>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
}
