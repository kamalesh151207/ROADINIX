import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan: "#00f5ff",
          red: "#ff0055",
          green: "#00ff88",
          orange: "#ff6b00",
          purple: "#bf00ff",
          yellow: "#ffdd00",
        },
        dark: {
          950: "var(--dark-950)",
          900: "var(--dark-900)",
          800: "var(--dark-800)",
          700: "var(--dark-700)",
          600: "var(--dark-600)",
          500: "var(--dark-500)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      animation: {
        "pulse-neon": "pulseNeon 2s ease-in-out infinite",
        "spin-slow": "spin 3s linear infinite",
        "float": "float 3s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "scan": "scan 2s linear infinite",
        "flicker": "flicker 0.15s infinite",
        "slide-in": "slideIn 0.3s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "fade-in": "fadeIn 0.5s ease-out",
        "dash": "dash 1.5s ease-in-out infinite",
        "ripple": "ripple 1.5s linear infinite",
        "marquee": "marquee 20s linear infinite",
      },
      keyframes: {
        pulseNeon: {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 10px #00f5ff, 0 0 20px #00f5ff" },
          "50%": { opacity: "0.7", boxShadow: "0 0 5px #00f5ff" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        glow: {
          from: { textShadow: "0 0 10px #00f5ff, 0 0 20px #00f5ff" },
          to: { textShadow: "0 0 20px #00f5ff, 0 0 40px #00f5ff, 0 0 60px #00f5ff" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        flicker: {
          "0%, 19.999%, 22%, 62.999%, 64%, 64.999%, 70%, 100%": { opacity: "1" },
          "20%, 21.999%, 63%, 63.999%, 65%, 69.999%": { opacity: "0.4" },
        },
        slideIn: {
          from: { transform: "translateX(-20px)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        slideUp: {
          from: { transform: "translateY(20px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        dash: {
          "0%": { strokeDashoffset: "283" },
          "50%": { strokeDashoffset: "0" },
          "100%": { strokeDashoffset: "-283" },
        },
        ripple: {
          "0%": { transform: "scale(0.8)", opacity: "1" },
          "100%": { transform: "scale(2.5)", opacity: "0" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      backgroundImage: {
        "grid-pattern": "linear-gradient(rgba(0,245,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,255,0.03) 1px, transparent 1px)",
        "cyber-gradient": "linear-gradient(135deg, #050a14 0%, #0d1628 50%, #050a14 100%)",
      },
      backgroundSize: {
        "grid": "40px 40px",
      },
      boxShadow: {
        "neon-cyan": "0 0 15px rgba(0,245,255,0.5), 0 0 30px rgba(0,245,255,0.2)",
        "neon-red": "0 0 15px rgba(255,0,85,0.5), 0 0 30px rgba(255,0,85,0.2)",
        "neon-green": "0 0 15px rgba(0,255,136,0.5), 0 0 30px rgba(0,255,136,0.2)",
        "neon-orange": "0 0 15px rgba(255,107,0,0.5), 0 0 30px rgba(255,107,0,0.2)",
        "glass": "0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
