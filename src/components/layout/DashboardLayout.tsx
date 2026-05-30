"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";
import Sidebar from "@/components/layout/Sidebar";
import EmergencyPopup from "@/components/emergency/EmergencyPopup";
import ChatBot from "@/components/ai/ChatBot";
import VoiceAssistant from "@/components/ai/VoiceAssistant";
import { useSensorSimulation } from "@/hooks/useSensorSimulation";
import { useSocket } from "@/hooks/useSocket";
import { useRouter } from "next/navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, showEmergencyPopup, sensorData, addLog, sidebarCollapsed, socketConnected } = useAppStore();
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [weather, setWeather] = useState({ temp: 32, condition: "Partly Cloudy", humidity: 68 });
  useSensorSimulation();
  useSocket();

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
  }, [isAuthenticated]);

  return (
    <div className="flex h-screen bg-transparent overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-3 bg-dark-800/60 backdrop-blur-xl border-b border-white/5 shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={socketConnected ? "status-dot-green" : "status-dot-cyan"} />
              <span className="text-xs font-mono text-slate-400 tracking-wider">
                {socketConnected ? "SYSTEM ONLINE · WS" : "SYSTEM ONLINE · LOCAL"}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-dark-700/60 border border-white/5">
              <span className="text-xs text-slate-400 font-mono">🌡️ {weather.temp}°C</span>
              <span className="text-slate-600">|</span>
              <span className="text-xs text-slate-400 font-mono">☁️ {weather.condition}</span>
              <span className="text-slate-600">|</span>
              <span className="text-xs text-slate-400 font-mono">💧 {weather.humidity}%</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Speed ticker */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neon-cyan/5 border border-neon-cyan/20">
              <span className="text-xs font-mono text-slate-400">SPEED</span>
              <span className="text-sm font-bold text-neon-cyan font-mono">{sensorData.speed} km/h</span>
            </div>

            {/* GPS */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neon-green/5 border border-neon-green/20">
              <span className="text-xs">📍</span>
              <span className="text-xs font-mono text-neon-green">{sensorData.gpsSignal}%</span>
            </div>

            {/* Notifications */}
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative w-9 h-9 rounded-xl bg-dark-700/60 border border-white/10 flex items-center justify-center hover:border-neon-cyan/40 transition-all"
            >
              <span className="text-base">🔔</span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-neon-red rounded-full animate-pulse" />
            </button>

            {/* Time */}
            <div className="px-3 py-1.5 rounded-lg bg-dark-700/60 border border-white/5">
              <LiveClock />
            </div>
          </div>
        </header>

        {/* Notification panel */}
        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-14 right-4 z-50 w-80 glass-card-cyan rounded-2xl p-4 shadow-xl"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-neon-cyan">Notifications</h3>
                <button onClick={() => setNotifOpen(false)} className="text-slate-400 hover:text-white text-xs">✕</button>
              </div>
              {[
                { icon: "🚨", text: "Emergency protocol ready", time: "Just now", color: "text-neon-red" },
                { icon: "📍", text: "GPS signal strong — 94%", time: "2m ago", color: "text-neon-green" },
                { icon: "🧠", text: "AI monitoring active", time: "5m ago", color: "text-neon-cyan" },
                { icon: "📡", text: "MQTT broker connected", time: "10m ago", color: "text-neon-cyan" },
              ].map((n, i) => (
                <div key={i} className="flex items-start gap-3 py-2.5 border-b border-white/5 last:border-0">
                  <span className="text-base">{n.icon}</span>
                  <div>
                    <p className={`text-xs font-medium ${n.color}`}>{n.text}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key="page"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Emergency Popup */}
      <AnimatePresence>{showEmergencyPopup && <EmergencyPopup />}</AnimatePresence>

      {/* Voice Assistant */}
      <VoiceAssistant />

      {/* Chatbot */}
      <ChatBot />
    </div>
  );
}

function LiveClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="text-xs font-mono text-neon-cyan">{time}</span>;
}
