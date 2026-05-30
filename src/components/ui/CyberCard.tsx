"use client";
import React from "react";
import { motion } from "framer-motion";

interface CyberCardProps {
  children: React.ReactNode;
  className?: string;
  borderColor?: string;
  glowColor?: string;
  hoverY?: number;
  delay?: number;
  onClick?: () => void;
  showCorners?: boolean;
}

export default function CyberCard({
  children,
  className = "",
  borderColor = "rgba(255, 42, 133, 0.15)",
  glowColor = "rgba(255, 42, 133, 0.15)",
  hoverY = -1.5,
  delay = 0,
  onClick,
  showCorners = true,
}: CyberCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={onClick || hoverY !== 0 ? { y: hoverY, boxShadow: `0 20px 40px ${glowColor}` } : undefined}
      onClick={onClick}
      className={`relative rounded-2xl border backdrop-blur-2xl transition-all duration-300 group ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={{
        background: "rgba(255, 255, 255, 0.8)",
        borderColor: borderColor,
        boxShadow: `0 10px 30px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)`,
      }}
    >
      {/* Interactive Corner Brackets */}
      {showCorners && (
        <>
          <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 pointer-events-none rounded-tl-sm transition-all duration-300 group-hover:scale-110" style={{ borderColor: glowColor }} />
          <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 pointer-events-none rounded-tr-sm transition-all duration-300 group-hover:scale-110" style={{ borderColor: glowColor }} />
          <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 pointer-events-none rounded-bl-sm transition-all duration-300 group-hover:scale-110" style={{ borderColor: glowColor }} />
          <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 pointer-events-none rounded-br-sm transition-all duration-300 group-hover:scale-110" style={{ borderColor: glowColor }} />
        </>
      )}

      {/* Cyber Grid Pattern Background (very subtle overlay) */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.003)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.003)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none rounded-2xl" />

      {/* Actual Content */}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
