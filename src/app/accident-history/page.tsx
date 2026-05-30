"use client";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { mockAccidentHistory } from "@/lib/mockData";
import CyberCard from "@/components/ui/CyberCard";

const severityConfig: Record<string, { color: string; bg: string }> = {
  High: { color: "#ff0055", bg: "rgba(255,0,85,0.12)" },
  Medium: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  Low: { color: "#ffdd00", bg: "rgba(255,221,0,0.12)" },
};

const statusConfig: Record<string, { color: string }> = {
  Resolved: { color: "#10b981" },
  "False Alarm": { color: "#64748b" },
  Active: { color: "#ff0055" },
};

export default function AccidentHistoryPage() {
  const total = mockAccidentHistory.length;
  const high = mockAccidentHistory.filter((a) => a.severity === "High").length;
  const falseAlarms = mockAccidentHistory.filter((a) => a.status === "False Alarm").length;
  const avgScore = Math.round(mockAccidentHistory.reduce((s, a) => s + a.aiScore, 0) / total);

  return (
    <DashboardLayout>
      <div className="p-8 lg:p-12 space-y-8 lg:space-y-12">
        <div>
          <h1 className="text-3xl font-black gradient-text tracking-widest">ACCIDENT HISTORY</h1>
          <p className="text-slate-500 text-sm font-mono mt-1">Historical incident records & AI analysis</p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
          {[
            { label: "Total Incidents", value: total, icon: "📋", color: "#8b5cf6" },
            { label: "High Severity", value: high, icon: "🚨", color: "#ff0055" },
            { label: "False Alarms", value: falseAlarms, icon: "⚠️", color: "#f59e0b" },
            { label: "Avg AI Score", value: `${avgScore}%`, icon: "🧠", color: "#ff2a85" },
          ].map((card, i) => (
            <CyberCard key={card.label} delay={i * 0.08} borderColor={`${card.color}25`} glowColor={`${card.color}15`} className="p-5 text-center" hoverY={-1}>
              <span className="text-4xl">{card.icon}</span>
              <div className="text-3xl font-black font-mono mt-3" style={{ color: card.color }}>{card.value}</div>
              <div className="text-xs text-slate-500 mt-1.5 font-mono uppercase tracking-wider">{card.label}</div>
            </CyberCard>
          ))}
        </div>

        {/* Incident cards */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white uppercase tracking-wider">Incident Records</h3>
          {mockAccidentHistory.map((accident, i) => {
            const sev = severityConfig[accident.severity];
            const stat = statusConfig[accident.status];
            return (
              <CyberCard key={accident.id} delay={i * 0.08} borderColor={`${sev.color}25`} glowColor={`${sev.color}10`} className="p-5 overflow-hidden" hoverY={-1}>
                {/* Thick severity left edge */}
                <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ background: sev.color }} />
                <div className="flex flex-wrap items-center gap-5 justify-between">
                  {/* ID & Date */}
                  <div className="shrink-0 min-w-[120px]">
                    <div className="text-sm font-bold text-neon-cyan font-mono">{accident.id}</div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">{accident.date} · {accident.time}</div>
                  </div>

                  {/* Location & Type */}
                  <div className="flex-1 min-w-[180px]">
                    <div className="text-sm font-medium text-white">📍 {accident.location}</div>
                    <div className="text-xs text-slate-400 mt-1 font-mono">Type: {accident.type}</div>
                  </div>

                  {/* AI Score */}
                  <div className="text-center shrink-0 min-w-[80px]">
                    <div className="text-xl font-black font-mono text-purple-400">{accident.aiScore}%</div>
                    <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider mt-0.5">AI Score</div>
                  </div>

                  {/* Dispatched */}
                  <div className="flex flex-wrap gap-2 shrink-0 min-w-[160px]">
                    {accident.dispatched.length > 0 ? accident.dispatched.map((d) => (
                      <span key={d} className="text-[10px] font-mono px-3 py-1 rounded-full bg-dark-700 border border-white/10 text-slate-300 font-bold">
                        {d === "Ambulance" ? "🚑" : d === "Police" ? "🚔" : "🚒"} {d}
                      </span>
                    )) : (
                      <span className="text-[10px] text-slate-600 font-mono italic">No dispatch</span>
                    )}
                  </div>

                  {/* Badges */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-[10px] font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                      style={{ color: sev.color, background: sev.bg, border: `1px solid ${sev.color}30` }}>
                      {accident.severity}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                      style={{ color: stat.color, background: `${stat.color}15`, border: `1px solid ${stat.color}30` }}>
                      {accident.status}
                    </span>
                  </div>
                </div>

                {/* AI progress line bar */}
                <div className="mt-4 w-full h-1.5 bg-dark-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${accident.aiScore}%`, background: `linear-gradient(90deg, ${sev.color}80, ${sev.color})` }} />
                </div>
              </CyberCard>
            );
          })}
        </div>

        {/* Timeline view */}
        <CyberCard borderColor="rgba(255, 42, 133, 0.25)" glowColor="rgba(255, 42, 133, 0.1)" className="p-8">
          <h3 className="text-base font-bold text-white mb-6 uppercase tracking-wider">Incident Timeline</h3>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-neon-cyan/40 to-transparent" />
            <div className="space-y-6">
              {mockAccidentHistory.map((acc) => {
                const sev = severityConfig[acc.severity];
                return (
                  <div key={acc.id} className="flex items-start gap-5 pl-8 relative">
                    <div className="absolute left-2.5 top-1.5 w-3 h-3 rounded-full border-2"
                      style={{ borderColor: sev.color, background: sev.color, boxShadow: `0 0 8px ${sev.color}` }} />
                    <div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-xs font-mono text-slate-500">{acc.date}</span>
                        <span className="text-sm font-bold text-white">{acc.type}</span>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wide" style={{ color: sev.color }}>{acc.severity}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 font-mono">📍 {acc.location} · AI Confidence: {acc.aiScore}%</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CyberCard>
      </div>
    </DashboardLayout>
  );
}
