"use client";
import { useAppStore } from "@/store";
import { motion } from "framer-motion";

export default function LiveTerminal({ maxLines = 12 }: { maxLines?: number }) {
  const { logs, theme } = useAppStore();
  const displayed = logs.slice(0, maxLines);

  const isLight = theme === "light";
  const colorMap: Record<string, string> = isLight ? {
    cyan: "#0369a1",
    green: "#047857",
    red: "#be123c",
    orange: "#c2410c",
    purple: "#7e22ce",
    yellow: "#a16207",
  } : {
    cyan: "#00f5ff",
    green: "#00ff88",
    red: "#ff0055",
    orange: "#ff6b00",
    purple: "#bf00ff",
    yellow: "#ffdd00",
  };

  const typeColors: Record<string, string> = isLight ? {
    AUTH: "#0369a1",
    GPS: "#047857",
    SENSOR: "#0369a1",
    AI: "#7e22ce",
    EMERGENCY: "#be123c",
    SERVICE: "#c2410c",
    MQTT: "#0369a1",
  } : {
    AUTH: "#00f5ff",
    GPS: "#00ff88",
    SENSOR: "#00f5ff",
    AI: "#bf00ff",
    EMERGENCY: "#ff0055",
    SERVICE: "#ff6b00",
    MQTT: "#00f5ff",
  };

  return (
    <div className="glass-card rounded-2xl p-4 h-full min-h-[200px] flex flex-col">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex gap-1.5">
          <span className="w-3 h-3 rounded-full bg-neon-red/60" />
          <span className="w-3 h-3 rounded-full bg-neon-orange/60" />
          <span className="w-3 h-3 rounded-full bg-neon-green/60" />
        </div>
        <span className="text-[10px] font-mono text-slate-500 tracking-wider uppercase ml-1">System Terminal</span>
        <div className="flex-1" />
        <div className="status-dot-green" />
        <span className="text-[10px] font-mono text-neon-green">LIVE</span>
      </div>
      <div className="flex-1 overflow-hidden space-y-1">
        {displayed.map((log) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-2 text-[10px] font-mono"
          >
            <span className="text-slate-600 shrink-0">{log.time}</span>
            <span className="shrink-0 px-1 rounded text-[9px] font-bold" style={{ color: typeColors[log.type] || (isLight ? "#0369a1" : "#00f5ff"), background: `${typeColors[log.type] || (isLight ? "#0369a1" : "#00f5ff")}15` }}>
              {log.type}
            </span>
            <span style={{ color: colorMap[log.color] || (isLight ? "#334155" : "#94a3b8") }} className="leading-4 break-all">{log.message}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
