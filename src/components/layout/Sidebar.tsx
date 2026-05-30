"use client";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";

const menuGroups = [
  {
    title: "Core Center",
    items: [
      { icon: "⊞", label: "Dashboard", path: "/dashboard" },
      { icon: "🚗", label: "Vehicle Monitor", path: "/vehicle-monitoring" },
      { icon: "🚨", label: "Emergency Alerts", path: "/emergency-alerts" },
    ]
  },
  {
    title: "Telemetry & AI",
    items: [
      { icon: "📍", label: "GPS Tracking", path: "/gps-tracking" },
      { icon: "🧠", label: "AI Analytics", path: "/ai-analytics" },
      { icon: "📡", label: "IoT Sensors", path: "/iot-sensors" },
    ]
  },
  {
    title: "Management",
    items: [
      { icon: "⚙️", label: "Service Mode", path: "/service-mode" },
      { icon: "📜", label: "Accident History", path: "/accident-history" },
      { icon: "🔧", label: "Settings", path: "/settings" },
    ]
  }
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { sidebarCollapsed, toggleSidebar, logout, serviceModeActive, emergencyActive, user } = useAppStore();

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="relative flex flex-col h-screen bg-slate-50/90 backdrop-blur-xl border-r border-slate-200/80 overflow-hidden shrink-0 z-30"
      style={{ boxShadow: "4px 0 30px rgba(0,0,0,0.05)" }}
    >
      {/* Top glow line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-neon-cyan/60 to-transparent" />

      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-200/80">
        <motion.div
          className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan/20 to-neon-purple/20 border border-neon-cyan/40 flex items-center justify-center shrink-0 cursor-pointer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleSidebar}
        >
          <span className="text-lg">🚑</span>
        </motion.div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
              <div className="text-xl font-black tracking-wider gradient-text font-mono">ROAD<span className="text-neon-red" style={{ textShadow: "0 0 10px rgba(255,0,85,0.4)" }}>SOS</span></div>
              <div className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">AI Emergency System</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Emergency / Service badge */}
      <AnimatePresence>
        {!sidebarCollapsed && (emergencyActive || serviceModeActive) && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mx-3 mt-3">
            {emergencyActive && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-neon-red/15 border border-neon-red/30 animate-pulse">
                <span className="text-xs">🚨</span>
                <span className="text-xs font-mono text-neon-red font-bold tracking-wider">EMERGENCY ACTIVE</span>
              </div>
            )}
            {serviceModeActive && !emergencyActive && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-neon-orange/15 border border-neon-orange/30">
                <span className="text-xs">⚙️</span>
                <span className="text-xs font-mono text-neon-orange font-bold tracking-wider">SERVICE MODE</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-6 overflow-y-auto">
        {menuGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-3">
            {!sidebarCollapsed && (
              <div className="text-[10px] font-extrabold text-slate-400 font-mono tracking-widest uppercase px-3 mb-1">
                {group.title}
              </div>
            )}
            <div className="space-y-2">
              {group.items.map((item) => {
                const isActive = pathname === item.path;
                return (
                  <motion.button
                    key={item.path}
                    onClick={() => router.push(item.path)}
                    whileHover={{ x: sidebarCollapsed ? 0 : 2 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 text-left relative group ${
                      isActive
                        ? "bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/35 shadow-[0_0_15px_rgba(255,42,133,0.1)]"
                        : "text-slate-500 hover:text-slate-900 hover:bg-black/5"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-neon-cyan rounded-r-full"
                        style={{ boxShadow: "0 0 8px rgba(255,42,133,0.8)" }}
                      />
                    )}
                    <span className={`text-base shrink-0 transition-all ${isActive ? "drop-shadow-[0_0_6px_rgba(255,42,133,0.8)]" : "group-hover:drop-shadow-[0_0_4px_rgba(0,0,0,0.2)]"}`}>
                      {item.icon}
                    </span>
                    <AnimatePresence>
                      {!sidebarCollapsed && (
                        <motion.span
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -8 }}
                          transition={{ duration: 0.15 }}
                          className="text-base font-bold whitespace-nowrap"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {/* Tooltip when collapsed */}
                    {sidebarCollapsed && (
                      <div className="absolute left-full ml-2 px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                        {item.label}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User & Logout */}
      <div className="border-t border-slate-200/80 p-3 space-y-2">
        <AnimatePresence>
          {!sidebarCollapsed && user && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 px-2 py-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan/40 to-neon-purple/40 border border-neon-cyan/30 flex items-center justify-center text-xs font-bold text-neon-cyan shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{user.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          onClick={logout}
          whileHover={{ x: sidebarCollapsed ? 0 : 2 }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:text-neon-red hover:bg-neon-red/5 transition-all duration-200 group"
        >
          <span className="text-base shrink-0">🚪</span>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm font-medium">
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.aside>
  );
}
