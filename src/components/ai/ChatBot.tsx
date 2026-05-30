"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";

const RESPONSES: Record<string, string> = {
  speed: "Current speed is {speed} km/h. Highway limit is 100 km/h.",
  fuel: "Fuel level at {fuel}%. Estimated range: {range} km.",
  temp: "Engine temperature: {temp}°C. Normal operating range: 80-100°C.",
  gps: "GPS signal strength: {gps}%. Location locked at {lat}, {lng}.",
  battery: "Battery health: {battery}%. System nominal.",
  emergency: "No active emergencies. AI monitoring is running at confidence level {ai}%.",
  hello: "Hello! I'm RoadSOS AI. How can I assist you with your vehicle monitoring?",
  help: "I can help with: speed, fuel, temperature, GPS, battery, emergency status. Just ask!",
  status: "All systems nominal. Vehicle is operating within safe parameters.",
};

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hello! I'm RoadSOS AI Assistant. Ask me about your vehicle status, sensors, or emergency protocols. 🚑" }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { sensorData } = useAppStore();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getResponse = (q: string): string => {
    const lower = q.toLowerCase();
    let response = "I'm analyzing your query... Please ask about speed, fuel, temperature, GPS, battery, or emergency status.";
    for (const [key, val] of Object.entries(RESPONSES)) {
      if (lower.includes(key)) {
        response = val
          .replace("{speed}", String(sensorData.speed))
          .replace("{fuel}", String(Math.round(sensorData.fuel)))
          .replace("{range}", String(Math.round(sensorData.fuel * 8)))
          .replace("{temp}", String(sensorData.engineTemp))
          .replace("{gps}", String(sensorData.gpsSignal))
          .replace("{lat}", sensorData.latitude.toFixed(4))
          .replace("{lng}", sensorData.longitude.toFixed(4))
          .replace("{battery}", String(Math.round(sensorData.battery)))
          .replace("{ai}", String(sensorData.aiConfidence));
        break;
      }
    }
    return response;
  };

  const send = async () => {
    if (!input.trim()) return;
    const q = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setTyping(true);
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));
    setTyping(false);
    setMessages((m) => [...m, { role: "bot", text: getResponse(q) }]);
  };

  return (
    <>
      {/* Toggle button */}
      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl"
        style={{ background: "linear-gradient(135deg, rgba(0,245,255,0.2), rgba(191,0,255,0.2))", border: "1px solid rgba(0,245,255,0.5)", boxShadow: "0 0 20px rgba(0,245,255,0.3)" }}
      >
        <span className="text-xl">{open ? "✕" : "🤖"}</span>
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-24 right-6 z-50 w-80 h-96 flex flex-col rounded-2xl overflow-hidden"
            style={{ background: "rgba(8,15,30,0.95)", border: "1px solid rgba(0,245,255,0.25)", boxShadow: "0 0 40px rgba(0,245,255,0.15)" }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5" style={{ background: "rgba(0,245,255,0.08)" }}>
              <span className="text-xl">🤖</span>
              <div>
                <p className="text-sm font-bold text-neon-cyan">RoadSOS AI</p>
                <p className="text-[10px] text-neon-green font-mono">● Online</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-neon-cyan/15 border border-neon-cyan/25 text-neon-cyan text-right"
                      : "bg-dark-700/80 border border-white/8 text-slate-300"
                  }`}>
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {typing && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-1.5 px-3 py-2">
                  {[0, 1, 2].map((i) => (
                    <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-neon-cyan"
                      animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }} />
                  ))}
                </motion.div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="flex gap-2 p-3 border-t border-white/5">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Ask about your vehicle..."
                className="flex-1 px-3 py-2 rounded-lg bg-dark-700/60 border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-neon-cyan/40"
              />
              <button onClick={send}
                className="px-3 py-2 rounded-lg text-neon-cyan text-sm font-bold hover:bg-neon-cyan/10 transition-all"
                style={{ border: "1px solid rgba(0,245,255,0.3)" }}>
                ➤
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
