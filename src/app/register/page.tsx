"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAppStore } from "@/store";
import { MOCK_AUTH, auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", vehicleType: "Car", plate: "" });
  const [loading, setLoading] = useState(false);
  const [strength, setStrength] = useState(0);
  const { login } = useAppStore();
  const router = useRouter();

  const calcStrength = (p: string) => {
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    setStrength(s);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (MOCK_AUTH) {
        await new Promise((r) => setTimeout(r, 1200));
        login(form.email, form.name);
        router.push("/dashboard");
      } else {
        if (auth && db) {
          const userCredential = await createUserWithEmailAndPassword(auth, form.email, form.password);
          await updateProfile(userCredential.user, { displayName: form.name });
          
          // Save vehicle details to Firestore
          await setDoc(doc(db, "users", userCredential.user.uid), {
            name: form.name,
            email: form.email,
            vehicleType: form.vehicleType,
            vehiclePlate: form.plate,
            createdAt: new Date().toISOString(),
          });

          login(form.email, form.name);
          router.push("/dashboard");
        } else {
          throw new Error("Firebase services failed to initialize");
        }
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Registration failed");
      setLoading(false);
    }
  };

  const strengthColors = ["bg-neon-red", "bg-neon-orange", "bg-neon-yellow", "bg-neon-green"];
  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];

  return (
    <div className="min-h-screen bg-dark-900 grid-bg flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-neon-green/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-96 h-96 bg-neon-cyan/5 rounded-full blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-wider gradient-text mb-2">ROAD<span className="text-neon-red">SOS</span></h1>
          <p className="text-slate-400 text-sm">Register as a new emergency operator</p>
        </div>

        <div className="glass-card-green p-8 rounded-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Full Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-100/60 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-neon-green/60 transition-all"
                  placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Email</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-100/60 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-neon-green/60 transition-all"
                  placeholder="you@email.com" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Password</label>
              <input required type="password" value={form.password}
                onChange={(e) => { setForm({ ...form, password: e.target.value }); calcStrength(e.target.value); }}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-100/60 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-neon-green/60 transition-all"
                placeholder="Min 8 characters" />
              {form.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex gap-1 flex-1">
                    {[0,1,2,3].map((i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < strength ? strengthColors[strength-1] : "bg-dark-600"}`} />
                    ))}
                  </div>
                  <span className="text-xs font-mono text-slate-400">{strength > 0 ? strengthLabels[strength-1] : ""}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Confirm Password</label>
              <input required type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                className={`w-full px-3 py-2.5 rounded-lg bg-slate-100/60 border text-slate-800 text-sm focus:outline-none transition-all ${form.confirm && form.confirm !== form.password ? "border-neon-red/60" : "border-slate-200 focus:border-neon-green/60"}`}
                placeholder="Re-enter password" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Vehicle Type</label>
                <select value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-100/60 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-neon-green/60 transition-all cursor-pointer">
                  <option value="Car">🚗 Car</option>
                  <option value="Bike">🏍️ Bike</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Plate Number</label>
                <input value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-100/60 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-neon-green/60 transition-all uppercase"
                  placeholder="TN 01 AB 1234" />
              </div>
            </div>

            <button type="submit" disabled={loading || (!!form.confirm && form.confirm !== form.password)}
              className="w-full py-3.5 rounded-xl font-bold text-sm tracking-widest uppercase transition-all duration-300 disabled:opacity-50 mt-2"
              style={{ background: "linear-gradient(135deg, rgba(0,255,136,0.2), rgba(0,245,255,0.2))", border: "1px solid rgba(0,255,136,0.4)", color: "#00ff88" }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-neon-green border-t-transparent rounded-full animate-spin" />
                  REGISTERING...
                </span>
              ) : "CREATE COMMAND ACCESS"}
            </button>
          </form>

          <div className="mt-5 text-center">
            <a href="/login" className="text-neon-cyan text-sm hover:text-white transition-colors">← Back to Login</a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
