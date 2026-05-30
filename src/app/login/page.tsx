"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAppStore } from "@/store";
import { MOCK_AUTH, auth } from "@/lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

export default function LoginPage() {
  const [email, setEmail] = useState("demo@roadsos.ai");
  const [password, setPassword] = useState("roadsos2026");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAppStore();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (MOCK_AUTH) {
        await new Promise((r) => setTimeout(r, 1000));
        if (email === "demo@roadsos.ai" && password === "roadsos2026") {
          login(email, "Operator Agent");
          router.push("/dashboard");
        } else if (email && password.length >= 6) {
          const name = email.split("@")[0].replace(/\./g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
          login(email, name);
          router.push("/dashboard");
        } else {
          throw new Error("Invalid credentials. Try demo@roadsos.ai / roadsos2026");
        }
      } else {
        if (auth) {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          const name = userCredential.user?.displayName || email.split("@")[0];
          login(email, name);
          router.push("/dashboard");
        } else {
          throw new Error("Firebase Auth initialization failed");
        }
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 grid-bg flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-cyan/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-purple/5 rounded-full blur-3xl" />
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neon-cyan/50 to-transparent" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-neon-cyan/20 to-neon-purple/20 border border-neon-cyan/40 flex items-center justify-center">
                <span className="text-2xl">🚑</span>
              </div>
              <div className="absolute -inset-1 rounded-xl border border-neon-cyan/20 animate-pulse" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-black tracking-wider gradient-text">ROAD<span className="text-neon-red neon-text-red">SOS</span></h1>
              <p className="text-xs text-slate-500 tracking-widest uppercase font-mono">Emergency AI System</p>
            </div>
          </div>
          <p className="text-slate-400 text-sm">Command Center Access — Authorized Personnel Only</p>
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="glass-card-cyan p-8 rounded-2xl"
        >
          <div className="flex items-center gap-2 mb-6">
            <div className="status-dot-green" />
            <span className="text-xs font-mono text-neon-green tracking-wider">SECURE CONNECTION ESTABLISHED</span>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-2 tracking-wider uppercase">Agent ID (Email)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-slate-100/60 border border-slate-200 text-slate-800 placeholder-slate-500 focus:outline-none focus:border-neon-cyan/60 focus:shadow-neon-cyan transition-all duration-300 font-mono text-sm"
                placeholder="agent@roadsos.ai"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-2 tracking-wider uppercase">Access Code (Password)</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-slate-100/60 border border-slate-200 text-slate-800 placeholder-slate-500 focus:outline-none focus:border-neon-cyan/60 focus:shadow-neon-cyan transition-all duration-300 font-mono text-sm"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-neon-red text-xs font-mono bg-neon-red/10 border border-neon-red/20 rounded-lg px-3 py-2">
                ⚠ {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-sm tracking-widest uppercase transition-all duration-300 disabled:opacity-50 relative overflow-hidden group"
              style={{ background: "linear-gradient(135deg, rgba(0,245,255,0.2), rgba(191,0,255,0.2))", border: "1px solid rgba(0,245,255,0.4)" }}
            >
              <span className="relative z-10 text-neon-cyan group-hover:text-white transition-colors">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" />
                    AUTHENTICATING...
                  </span>
                ) : "INITIALIZE SESSION"}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/5 text-center">
            <p className="text-slate-500 text-xs mb-3">New operator?</p>
            <a href="/register" className="text-neon-cyan text-sm hover:text-white transition-colors font-medium">
              Register Command Access →
            </a>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-neon-cyan/5 border border-neon-cyan/10">
            <p className="text-xs text-slate-500 font-mono text-center">Demo: demo@roadsos.ai / roadsos2026</p>
          </div>
        </motion.div>

        <p className="text-center text-xs text-slate-600 mt-6 font-mono">
          © 2026 RoadSOS — AI Emergency Response Network v2.0
        </p>
      </motion.div>
    </div>
  );
}
