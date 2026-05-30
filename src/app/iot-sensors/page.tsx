"use client";
import { motion } from "framer-motion";
import { useAppStore } from "@/store";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { mockTelemetryHistory } from "@/lib/mockData";
import CyberCard from "@/components/ui/CyberCard";

const sensors = [
  { id: "speed", label: "Speed", icon: "⚡", unit: "km/h", dataKey: "speed", color: "#ff2a85", max: 200 },
  { id: "temp", label: "Engine Temp", icon: "🌡️", unit: "°C", dataKey: "engineTemp", color: "#f59e0b", max: 150 },
  { id: "fuel", label: "Fuel Level", icon: "⛽", unit: "%", dataKey: "fuel", color: "#10b981", max: 100 },
  { id: "shock", label: "Shock Force", icon: "💥", unit: "g", dataKey: "shock", color: "#8b5cf6", max: 2 },
];

function SensorChart({ sensor }: { sensor: typeof sensors[0] }) {
  const { sensorData } = useAppStore();
  const currentVal = sensorData[sensor.dataKey as keyof typeof sensorData] as number;
  const pct = Math.min(100, (currentVal / sensor.max) * 100);

  return (
    <CyberCard borderColor={`${sensor.color}25`} glowColor={`${sensor.color}15`} className="p-6" hoverY={-1.5}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{sensor.icon}</span>
          <div>
            <div className="text-sm font-bold text-white">{sensor.label}</div>
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">{sensor.unit}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xl font-black font-mono" style={{ color: sensor.color }}>{typeof currentVal === "number" ? currentVal.toFixed(sensor.id === "shock" ? 1 : 0) : currentVal}</div>
          <div className="text-[10px] text-slate-500 font-mono">{sensor.unit}</div>
        </div>
      </div>
      <div className="w-full h-2 bg-dark-700 rounded-full overflow-hidden mb-4">
        <motion.div className="h-full rounded-full" style={{ background: sensor.color, boxShadow: `0 0 8px ${sensor.color}` }}
          animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
      </div>
      <ResponsiveContainer width="100%" height={110}>
        <AreaChart data={mockTelemetryHistory.slice(-20)}>
          <defs>
            <linearGradient id={`grad-${sensor.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={sensor.color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={sensor.color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="time" hide />
          <YAxis hide />
          <Tooltip contentStyle={{ background: "#080f1e", border: `1px solid ${sensor.color}30`, borderRadius: 8, fontSize: 10 }} />
          <Area type="monotone" dataKey={sensor.dataKey} stroke={sensor.color} strokeWidth={2} fill={`url(#grad-${sensor.id})`} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </CyberCard>
  );
}

export default function IoTSensorsPage() {
  const { sensorData } = useAppStore();

  return (
    <DashboardLayout>
      <div className="p-8 lg:p-12 space-y-8 lg:space-y-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black gradient-text tracking-widest">IoT SENSORS</h1>
            <p className="text-slate-500 text-sm font-mono mt-1">Live telemetry from ESP32 modules</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neon-green/10 border border-neon-green/30">
              <div className="status-dot-green" />
              <span className="text-xs font-mono text-neon-green font-bold tracking-widest">MQTT CONNECTED</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neon-cyan/10 border border-neon-cyan/30">
              <div className="status-dot-cyan" />
              <span className="text-xs font-mono text-neon-cyan font-bold tracking-widest">ESP32 ONLINE</span>
            </div>
          </div>
        </div>

        {/* Connection status */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
          {[
            { label: "MQTT Broker", status: "Connected", icon: "📡", color: "#10b981" },
            { label: "ESP32 Device", status: "Online", icon: "🔌", color: "#10b981" },
            { label: "WiFi Signal", status: "Strong (-62dBm)", icon: "📶", color: "#ff2a85" },
            { label: "Data Rate", status: "1Hz", icon: "⚡", color: "#f59e0b" },
          ].map((item, i) => (
            <CyberCard key={item.label} delay={i * 0.05} borderColor={`${item.color}25`} glowColor={`${item.color}15`} className="p-4 flex items-center gap-4" hoverY={-1}>
              <span className="text-2xl">{item.icon}</span>
              <div>
                <div className="text-xs font-bold font-mono tracking-wide" style={{ color: item.color }}>{item.status}</div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider">{item.label}</div>
              </div>
            </CyberCard>
          ))}
        </div>

        {/* Sensor Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {sensors.map((sensor) => <SensorChart key={sensor.id} sensor={sensor} />)}
        </div>

        {/* Live Telemetry Stream */}
        <CyberCard borderColor="rgba(255, 42, 133, 0.25)" glowColor="rgba(255, 42, 133, 0.1)" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-neon-cyan uppercase tracking-wider">Live Telemetry Stream</h3>
            <div className="flex items-center gap-2">
              <div className="status-dot-green" />
              <span className="text-xs font-mono text-neon-green font-bold">STREAMING</span>
            </div>
          </div>
          <div className="font-mono text-xs space-y-2 overflow-hidden max-h-48">
            {Array.from({ length: 8 }, (_, i) => {
              const ts = new Date(Date.now() - i * 1000).toLocaleTimeString();
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex gap-4 py-1 border-b border-white/5 last:border-0">
                  <span className="text-slate-600 shrink-0">{ts}</span>
                  <span className="text-neon-green font-semibold shrink-0">ESP32/sensors/</span>
                  <span className="text-slate-300 truncate">
                    {`{ "spd":${sensorData.speed + Math.round((Math.random()-0.5)*4)}, "tmp":${sensorData.engineTemp}, "fuel":${Math.round(sensorData.fuel)}, "shk":${(Math.random()*0.4).toFixed(1)}, "lat":${sensorData.latitude.toFixed(4)}, "lng":${sensorData.longitude.toFixed(4)} }`}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </CyberCard>

        {/* MQTT Topics */}
        <CyberCard borderColor="rgba(255, 255, 255, 0.08)" className="p-6">
          <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">MQTT Topic Subscriptions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              "roadsos/vehicle/speed", "roadsos/vehicle/temperature", "roadsos/vehicle/fuel",
              "roadsos/sensors/shock", "roadsos/sensors/fire", "roadsos/sensors/smoke",
              "roadsos/gps/location", "roadsos/emergency/trigger",
            ].map((topic) => (
              <div key={topic} className="flex items-center gap-3 p-3 rounded-xl bg-dark-700/40 border border-white/5">
                <div className="status-dot-green" />
                <span className="text-xs font-mono text-neon-cyan font-medium">{topic}</span>
              </div>
            ))}
          </div>
        </CyberCard>
      </div>
    </DashboardLayout>
  );
}
