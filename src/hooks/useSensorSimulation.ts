"use client";
import { useEffect, useRef } from "react";
import { useAppStore } from "@/store";
import { mockTelemetryHistory } from "@/lib/mockData";

// Simulates real-time sensor updates using interval
export function useSensorSimulation() {
  const { updateSensorData, sensorData, serviceModeActive, setEmergencyPopup, addLog, showEmergencyPopup, socketConnected } = useAppStore();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const tick = useRef(0);
  const lastWarningTime = useRef(0);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      tick.current += 1;
      const t = tick.current;

      // Check fatigue warning regardless of connection type
      const currentFatigue = sensorData.driverFatigue;
      if (currentFatigue > 75 && Date.now() - lastWarningTime.current > 45000) {
        lastWarningTime.current = Date.now();
        if (typeof window !== "undefined" && window.speechSynthesis) {
          const utterance = new SpeechSynthesisUtterance("Warning: High driver fatigue detected. Please take a break.");
          utterance.rate = 0.95;
          window.speechSynthesis.speak(utterance);
        }
        addLog({ type: "AI", message: "😴 WARNING: High driver fatigue detected! Dispatching voice alert", color: "red" });
      }

      // If connected via WebSocket, let the backend drive telemetry
      if (socketConnected) return;

      // Fluctuate sensor values realistically
      const speedDelta = (Math.random() - 0.5) * 6;
      const newSpeed = Math.max(0, Math.min(180, sensorData.speed + speedDelta));
      const newTemp = Math.max(70, Math.min(130, sensorData.engineTemp + (Math.random() - 0.5) * 2));
      const newFuel = Math.max(0, sensorData.fuel - 0.01);
      const newShock = parseFloat((Math.random() * 0.4).toFixed(2));
      const newSmoke = parseFloat((Math.random() * 0.08).toFixed(3));
      const newBattery = Math.max(20, sensorData.battery - 0.005);
      const newFatigue = Math.min(100, sensorData.driverFatigue + (Math.random() - 0.3) * 0.5);
      const lat = sensorData.latitude + (Math.random() - 0.5) * 0.001;
      const lng = sensorData.longitude + (Math.random() - 0.5) * 0.001;

      updateSensorData({
        speed: Math.round(newSpeed),
        engineTemp: Math.round(newTemp),
        fuel: parseFloat(newFuel.toFixed(1)),
        shock: newShock,
        smoke: newSmoke,
        battery: parseFloat(newBattery.toFixed(1)),
        driverFatigue: Math.round(newFatigue),
        latitude: parseFloat(lat.toFixed(6)),
        longitude: parseFloat(lng.toFixed(6)),
        gpsSignal: Math.floor(90 + Math.random() * 10),
        sensorHealth: Math.floor(95 + Math.random() * 5),
        aiConfidence: Math.floor(5 + Math.random() * 20),
      });

      // Log GPS every 10s
      if (t % 10 === 0) {
        addLog({ type: "GPS", message: `Location update — Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}, Speed: ${Math.round(newSpeed)} km/h`, color: "green" });
      }

      // Log sensor every 15s
      if (t % 15 === 0) {
        addLog({ type: "SENSOR", message: `Telemetry — Temp: ${Math.round(newTemp)}°C, Fuel: ${newFuel.toFixed(0)}%, Shock: ${newShock}g`, color: "cyan" });
      }

      // Simulate crash detection (rare, not in service mode, not popup already showing)
      if (!serviceModeActive && !showEmergencyPopup && newShock > 0.35 && Math.random() < 0.02) {
        addLog({ type: "AI", message: "⚠️ High shock detected — AI analyzing crash probability...", color: "orange" });
        if (Math.random() < 0.3) {
          addLog({ type: "AI", message: "🚨 CRASH PROBABILITY HIGH — Triggering emergency protocol", color: "red" });
          setEmergencyPopup(true);
        }
      }
    }, 1000);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [serviceModeActive, showEmergencyPopup, socketConnected, sensorData.driverFatigue]);

  return { telemetryHistory: mockTelemetryHistory };
}
