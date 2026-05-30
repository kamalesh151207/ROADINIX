"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { mockEmergencyContacts } from "@/lib/mockData";
import CyberCard from "@/components/ui/CyberCard";

const tabs = ["Profile", "Vehicle", "Emergency Contacts", "Notifications", "Appearance"];

export default function SettingsPage() {
  const { user, vehicleType, setVehicleType, theme, setTheme, serviceModeActive, toggleServiceMode, addLog, language, setLanguage } = useAppStore();
  const [activeTab, setActiveTab] = useState("Profile");
  const [saved, setSaved] = useState(false);
  const [contacts, setContacts] = useState(mockEmergencyContacts);
  const [profile, setProfile] = useState({
    name: user?.name || "Demo User",
    email: user?.email || "demo@roadsos.ai",
    phone: user?.phone || "+91 98765 43210",
  });
  const [vehicle, setVehicle] = useState({
    model: user?.vehicleModel || "Honda City 2024",
    plate: user?.vehiclePlate || "TN 01 AB 1234",
    year: "2024",
    color: "Pearl White",
  });
  const [notifs, setNotifs] = useState({
    crashAlerts: true,
    gpsUpdates: true,
    fuelWarnings: true,
    maintenanceReminders: true,
    smsAlerts: false,
    emailAlerts: true,
  });

  const handleSave = () => {
    setSaved(true);
    addLog({ type: "AUTH", message: "⚙️ Settings saved successfully", color: "cyan" });
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <DashboardLayout>
      <div className="p-8 lg:p-12 space-y-8 lg:space-y-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black gradient-text tracking-widest">SETTINGS</h1>
            <p className="text-slate-500 text-sm font-mono mt-1">System configuration & preferences</p>
          </div>
          <motion.button onClick={handleSave} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="px-6 py-2.5 rounded-xl font-bold text-xs tracking-widest uppercase transition-all cursor-pointer"
            style={saved
              ? { background: "rgba(0,255,136,0.2)", border: "1px solid rgba(0,255,136,0.5)", color: "#00ff88", boxShadow: "0 0 15px rgba(0,255,136,0.2)" }
              : { background: "rgba(0,245,255,0.1)", border: "1px solid rgba(0,245,255,0.4)", color: "#00f5ff" }}>
            {saved ? "✅ SAVED!" : "💾 SAVE CHANGES"}
          </motion.button>
        </div>

        <div className="flex gap-8 lg:gap-10 flex-col lg:flex-row">
          {/* Tab sidebar */}
          <div className="lg:w-52 flex flex-row lg:flex-col gap-2 flex-wrap shrink-0">
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-5 py-3.5 rounded-xl text-xs font-bold font-mono uppercase tracking-wider text-left transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === tab
                    ? "bg-neon-cyan/15 border border-neon-cyan/40 text-neon-cyan shadow-[0_0_15px_rgba(255,42,133,0.15)]"
                    : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`}>
                {tab}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <CyberCard borderColor="rgba(255, 42, 133, 0.25)" glowColor="rgba(255, 42, 133, 0.05)" className="flex-1 p-8 space-y-6" hoverY={0}>
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                className="space-y-6">

                {activeTab === "Profile" && (
                  <>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider mb-5">Driver Profile</h3>
                    <div className="flex items-center gap-5 mb-6">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-neon-cyan/30 to-neon-purple/30 border border-neon-cyan/40 flex items-center justify-center text-3xl font-black text-neon-cyan shadow-[0_0_15px_rgba(255,42,133,0.2)]">
                        {profile.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-white text-lg">{profile.name}</div>
                        <div className="text-xs text-slate-500 font-mono mt-1">{profile.email}</div>
                      </div>
                    </div>
                    <div className="space-y-5">
                      {Object.entries(profile).map(([key, val]) => (
                        <div key={key}>
                          <label className="block text-[10px] font-mono text-slate-400 mb-2 uppercase tracking-widest">{key}</label>
                          <input value={val} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                            className="w-full px-5 py-3 rounded-xl bg-slate-100/50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-neon-cyan/50 transition-all font-mono" />
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === "Vehicle" && (
                  <>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider mb-5">Vehicle Details</h3>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      {(["Car", "Bike"] as const).map((t) => (
                        <button key={t} onClick={() => setVehicleType(t)}
                          className={`py-3.5 rounded-xl font-bold text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${vehicleType === t ? "text-neon-cyan" : "text-slate-400"}`}
                          style={vehicleType === t ? { background: "rgba(255,42,133,0.15)", border: "1px solid rgba(255,42,133,0.4)" } : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                          {t === "Car" ? "🚗" : "🏍️"} {t}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-5">
                      {Object.entries(vehicle).map(([key, val]) => (
                        <div key={key}>
                          <label className="block text-[10px] font-mono text-slate-400 mb-2 uppercase tracking-widest">{key}</label>
                          <input value={val} onChange={(e) => setVehicle({ ...vehicle, [key]: e.target.value })}
                            className="w-full px-5 py-3 rounded-xl bg-slate-100/50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-neon-cyan/50 transition-all font-mono" />
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === "Emergency Contacts" && (
                  <>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider mb-5">Emergency Contacts</h3>
                    <div className="space-y-4">
                      {contacts.map((c, i) => (
                        <div key={i} className="flex items-center gap-4 p-5 rounded-xl bg-dark-700/40 border border-white/5">
                          <div className="w-12 h-12 rounded-xl bg-neon-red/15 border border-neon-red/30 flex items-center justify-center text-xl shrink-0">👤</div>
                          <div className="flex-1 space-y-2">
                            <input value={c.name} onChange={(e) => { const nc = [...contacts]; nc[i] = { ...nc[i], name: e.target.value }; setContacts(nc); }}
                              className="block w-full bg-transparent text-sm text-slate-800 font-bold focus:outline-none border-b border-transparent hover:border-slate-200 focus:border-neon-cyan/40 transition-all" />
                            <div className="flex gap-4">
                              <input value={c.relation} onChange={(e) => { const nc = [...contacts]; nc[i] = { ...nc[i], relation: e.target.value }; setContacts(nc); }}
                                className="flex-1 bg-transparent text-xs text-slate-400 focus:outline-none" />
                              <input value={c.phone} onChange={(e) => { const nc = [...contacts]; nc[i] = { ...nc[i], phone: e.target.value }; setContacts(nc); }}
                                className="flex-1 bg-transparent text-xs text-neon-cyan font-mono focus:outline-none font-bold" />
                            </div>
                          </div>
                        </div>
                      ))}
                      <button onClick={() => setContacts([...contacts, { name: "New Contact", relation: "Relation", phone: "+91 00000 00000" }])}
                        className="w-full py-4 rounded-xl text-xs font-mono uppercase tracking-widest text-slate-400 hover:text-neon-cyan border border-dashed border-white/10 hover:border-neon-cyan/30 transition-all cursor-pointer">
                        + Add Contact
                      </button>
                    </div>
                  </>
                )}

                {activeTab === "Notifications" && (
                  <>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider mb-5">Notification Settings</h3>
                    <div className="space-y-4">
                      {Object.entries(notifs).map(([key, val]) => {
                        const labels: Record<string, string> = {
                          crashAlerts: "🚨 Crash Alerts", gpsUpdates: "📍 GPS Updates",
                          fuelWarnings: "⛽ Fuel Warnings", maintenanceReminders: "🔧 Maintenance Reminders",
                          smsAlerts: "📱 SMS Alerts", emailAlerts: "📧 Email Alerts",
                        };
                        return (
                          <div key={key} className="flex items-center justify-between p-5 rounded-xl bg-dark-700/40 border border-white/5">
                            <span className="text-sm font-medium text-slate-300">{labels[key]}</span>
                            <button onClick={() => setNotifs({ ...notifs, [key]: !val })}
                              className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${val ? "bg-neon-cyan" : "bg-dark-600 border border-white/10"}`}>
                              <motion.div animate={{ x: val ? 24 : 2 }} transition={{ duration: 0.2 }}
                                className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {activeTab === "Appearance" && (
                  <>
                    <h3 className="text-base font-bold text-white uppercase tracking-wider mb-5">Appearance & System</h3>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-[10px] font-mono text-slate-400 mb-3 uppercase tracking-widest">Theme</label>
                        <div className="grid grid-cols-2 gap-4">
                          {(["dark", "light"] as const).map((t) => (
                            <button key={t} onClick={() => setTheme(t)}
                              className={`p-4 rounded-xl font-bold text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${theme === t ? "text-neon-cyan shadow-[0_0_15px_rgba(255,42,133,0.15)]" : "text-slate-400"}`}
                              style={theme === t ? { background: "rgba(255,42,133,0.15)", border: "1px solid rgba(255,42,133,0.4)" } : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
                              {t === "dark" ? "🌙 Dark Mode" : "☀️ Light Mode"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-5 rounded-xl bg-dark-700/40 border border-white/5">
                        <div>
                          <div className="text-sm font-bold text-white">Service Mode</div>
                          <div className="text-[11px] text-slate-500 font-mono mt-1">Disable crash detection during maintenance</div>
                        </div>
                        <button onClick={toggleServiceMode}
                          className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${serviceModeActive ? "bg-neon-orange" : "bg-dark-600 border border-white/10"}`}>
                          <motion.div animate={{ x: serviceModeActive ? 24 : 2 }} transition={{ duration: 0.2 }}
                            className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg" />
                        </button>
                      </div>

                      <div className="p-5 rounded-xl bg-dark-700/40 border border-white/5">
                        <label className="block text-[10px] font-mono text-slate-400 mb-3 uppercase tracking-widest">Language</label>
                        <select
                          value={language || "en"}
                          onChange={(e) => setLanguage(e.target.value as "en" | "ta" | "hi")}
                          className="w-full bg-slate-100/50 border border-slate-200 rounded-lg px-4 py-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-neon-cyan/50 cursor-pointer"
                        >
                          <option value="en">English (EN)</option>
                          <option value="ta">Tamil (தமிழ்)</option>
                          <option value="hi">Hindi (हिंदी)</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

              </motion.div>
            </AnimatePresence>
          </CyberCard>
        </div>
      </div>
    </DashboardLayout>
  );
}
