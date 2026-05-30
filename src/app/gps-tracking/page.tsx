"use client";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useAppStore } from "@/store";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { nearbyHospitals } from "@/lib/mockData";
import CyberCard from "@/components/ui/CyberCard";

export default function GPSTrackingPage() {
  const { sensorData, emergencyActive } = useAppStore();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === "undefined" || mapInstance.current) return;
    import("leaflet").then((L) => {
      // Fix default icon issue
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current!, { zoomControl: false }).setView([sensorData.latitude, sensorData.longitude], 14);
      mapInstance.current = map;

      // Dark tile layer
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: "© CartoDB",
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      // Vehicle marker
      const vehicleIcon = L.divIcon({
        className: "",
        html: `<div style="width:36px;height:36px;background:rgba(255,42,133,0.2);border:2px solid #ff2a85;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 0 16px rgba(255,42,133,0.8);font-size:18px;">🚗</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const vehicleMarker = L.marker([sensorData.latitude, sensorData.longitude], { icon: vehicleIcon }).addTo(map);
      vehicleMarker.bindPopup(`<div style="background:#080f1e;color:#ff2a85;border:1px solid rgba(255,42,133,0.3);border-radius:8px;padding:8px;font-family:monospace;font-size:11px;">🚗 YOUR VEHICLE<br/>Speed: ${sensorData.speed} km/h<br/>Lat: ${sensorData.latitude.toFixed(4)}<br/>Lng: ${sensorData.longitude.toFixed(4)}</div>`, { className: "custom-popup" });
      markerRef.current = vehicleMarker;

      // Pulse ring
      L.circle([sensorData.latitude, sensorData.longitude], {
        color: "#ff2a85", fillColor: "#ff2a85", fillOpacity: 0.05, weight: 1, radius: 200,
      }).addTo(map);

      // Hospital markers
      const hospitalIcon = L.divIcon({
        className: "",
        html: `<div style="width:28px;height:28px;background:rgba(0,255,136,0.2);border:2px solid #00ff88;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;">🏥</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      nearbyHospitals.forEach((h) => {
        L.marker([h.lat, h.lng], { icon: hospitalIcon }).addTo(map)
          .bindPopup(`<div style="background:#080f1e;color:#00ff88;border:1px solid rgba(0,255,136,0.3);border-radius:8px;padding:8px;font-family:monospace;font-size:11px;">🏥 ${h.name}<br/>Distance: ${h.distance}<br/>ETA: ${h.eta}</div>`);
        L.polyline([[sensorData.latitude, sensorData.longitude], [h.lat, h.lng]], {
          color: "#00ff8840", weight: 1, dashArray: "4 4",
        }).addTo(map);
      });

      // Emergency route when active
      if (emergencyActive) {
        L.polyline([[sensorData.latitude, sensorData.longitude], [nearbyHospitals[0].lat, nearbyHospitals[0].lng]], {
          color: "#ff0055", weight: 3, dashArray: "8 4",
        }).addTo(map);
      }
    });

    return () => { if (mapInstance.current) { mapInstance.current.remove(); mapInstance.current = null; } };
  }, [emergencyActive]);

  // Update marker on position change
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLatLng([sensorData.latitude, sensorData.longitude]);
    }
  }, [sensorData.latitude, sensorData.longitude]);

  return (
    <DashboardLayout>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <div className="p-8 lg:p-12 space-y-8 lg:space-y-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black gradient-text tracking-widest">GPS TRACKING</h1>
            <p className="text-slate-500 text-sm font-mono mt-1">Real-time vehicle location & emergency routing</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neon-green/10 border border-neon-green/30">
            <div className="status-dot-green" />
            <span className="text-xs font-mono text-neon-green font-bold tracking-widest uppercase">GPS LOCKED · {sensorData.gpsSignal}%</span>
          </div>
        </div>

        {/* Coordinates */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
          {[
            { label: "Latitude", value: sensorData.latitude.toFixed(4), icon: "📍", color: "#ff2a85" },
            { label: "Longitude", value: sensorData.longitude.toFixed(4), icon: "📍", color: "#ff2a85" },
            { label: "Speed", value: `${sensorData.speed} km/h`, icon: "⚡", color: "#10b981" },
            { label: "GPS Signal", value: `${sensorData.gpsSignal}%`, icon: "📡", color: "#10b981" },
          ].map((item, i) => (
            <CyberCard key={item.label} delay={i * 0.05} borderColor={`${item.color}25`} glowColor={`${item.color}15`} className="p-4 flex items-center gap-4" hoverY={-1}>
              <span className="text-2xl">{item.icon}</span>
              <div>
                <div className="text-sm font-bold font-mono" style={{ color: item.color }}>{item.value}</div>
                <div className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-wider">{item.label}</div>
              </div>
            </CyberCard>
          ))}
        </div>

        {/* Map */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-10">
          <div className="lg:col-span-3">
            <CyberCard borderColor="rgba(255, 42, 133, 0.25)" glowColor="rgba(255, 42, 133, 0.1)" className="overflow-hidden" style={{ height: 500 }}>
              <div ref={mapRef} className="w-full h-full z-10" />
            </CyberCard>
          </div>

          {/* Hospital list */}
          <div className="h-full">
            <CyberCard borderColor="rgba(16, 185, 129, 0.25)" glowColor="rgba(16, 185, 129, 0.1)" className="p-6 h-full flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-neon-green mb-4">🏥 Nearest Hospitals</h3>
                <div className="space-y-4 overflow-y-auto max-h-[380px] pr-1">
                  {nearbyHospitals.map((h, i) => (
                    <motion.div key={i} whileHover={{ x: 3 }} className="p-4 rounded-xl bg-dark-700/60 border border-neon-green/10 hover:border-neon-green/30 transition-all cursor-pointer">
                      <div className="text-sm font-medium text-white mb-1.5">{h.name}</div>
                      <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>📏 {h.distance}</span>
                        <span>⏱️ {h.eta}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
              {emergencyActive && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 p-4 rounded-xl bg-neon-red/10 border border-neon-red/30">
                  <div className="text-xs font-mono text-neon-red font-bold animate-pulse">🚨 EMERGENCY ROUTE ACTIVE</div>
                  <div className="text-xs text-slate-400 mt-1 font-mono">Routing to {nearbyHospitals[0].name}</div>
                </motion.div>
              )}
            </CyberCard>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
