"use client";
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useAppStore } from "@/store";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const {
    updateSensorData,
    setEmergency,
    addLog,
    socketConnected,
    setSocketConnected,
    emergencyActive,
    emergencyType,
    sensorData,
  } = useAppStore();

  const prevEmergencyActiveRef = useRef(emergencyActive);

  useEffect(() => {
    // Connect to Socket.IO server
    const socket = io(BACKEND_URL, {
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
      autoConnect: true,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setSocketConnected(true);
      addLog({
        type: "MQTT",
        message: `📡 Socket connected to backend: ${BACKEND_URL}`,
        color: "cyan",
      });
      // Set sensor connectivity states to true when connected
      updateSensorData({ mqttConnected: true, internetConnected: true });
    });

    socket.on("disconnect", () => {
      setSocketConnected(false);
      addLog({
        type: "MQTT",
        message: "🔌 Socket disconnected from backend",
        color: "orange",
      });
      updateSensorData({ mqttConnected: false });
    });

    socket.on("connect_error", () => {
      if (socketConnected) {
        setSocketConnected(false);
        updateSensorData({ mqttConnected: false });
      }
    });

    // Handle sensor updates from backend
    socket.on("sensorUpdate", (data) => {
      updateSensorData(data);
    });

    // Handle emergency alert broadcasted from backend
    socket.on("emergencyAlert", (data) => {
      // Avoid looping if we are already in emergency
      const currentStoreState = useAppStore.getState();
      if (!currentStoreState.emergencyActive) {
        setEmergency(true, data.type || "External Trigger");
        addLog({
          type: "EMERGENCY",
          message: `🚨 Broadcast alert received: ${data.type || "Accident"}`,
          color: "red",
        });
      }
    });

    // Handle emergency cleared broadcasted from backend
    socket.on("emergencyCleared", () => {
      const currentStoreState = useAppStore.getState();
      if (currentStoreState.emergencyActive) {
        setEmergency(false);
        addLog({
          type: "EMERGENCY",
          message: "✅ Broadcast clear: Emergency resolved",
          color: "green",
        });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Sync local emergency triggers to backend socket
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !socket.connected) return;

    if (emergencyActive && !prevEmergencyActiveRef.current) {
      // Local emergency just triggered
      socket.emit("triggerEmergency", {
        type: emergencyType || "Local Alert",
        location: {
          latitude: sensorData.latitude,
          longitude: sensorData.longitude,
        },
        aiConfidence: sensorData.aiConfidence,
      });
    } else if (!emergencyActive && prevEmergencyActiveRef.current) {
      // Local emergency just cleared
      socket.emit("clearEmergency");
    }

    prevEmergencyActiveRef.current = emergencyActive;
  }, [emergencyActive, emergencyType, sensorData.latitude, sensorData.longitude, sensorData.aiConfidence]);

  return socketRef.current;
}
