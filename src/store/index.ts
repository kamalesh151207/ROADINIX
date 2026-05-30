"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockSensorData, mockLogs, LogEntry, VehicleType } from "@/lib/mockData";

interface SensorData {
  speed: number;
  shock: number;
  fire: boolean;
  smoke: number;
  fuel: number;
  engineTemp: number;
  tirePressure: { fl: number; fr: number; rl: number; rr: number };
  helmet: boolean;
  tiltAngle: number;
  battery: number;
  gpsSignal: number;
  aiConfidence: number;
  sensorHealth: number;
  internetConnected: boolean;
  mqttConnected: boolean;
  driverFatigue: number;
  latitude: number;
  longitude: number;
}

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  vehicleType: VehicleType;
  vehicleModel: string;
  vehiclePlate: string;
  avatar?: string;
}

interface AppState {
  // Auth
  isAuthenticated: boolean;
  user: UserProfile | null;
  // Sensor data
  sensorData: SensorData;
  // Emergency
  emergencyActive: boolean;
  emergencyType: string;
  serviceModeActive: boolean;
  // UI
  sidebarCollapsed: boolean;
  vehicleType: VehicleType;
  theme: "dark" | "light";
  language: "en" | "ta" | "hi";
  socketConnected: boolean;
  // Logs
  logs: LogEntry[];
  // Emergency popup
  showEmergencyPopup: boolean;
  // Actions
  login: (email: string, name: string) => void;
  logout: () => void;
  updateSensorData: (data: Partial<SensorData>) => void;
  setEmergency: (active: boolean, type?: string) => void;
  toggleServiceMode: () => void;
  toggleSidebar: () => void;
  setVehicleType: (type: VehicleType) => void;
  setTheme: (theme: "dark" | "light") => void;
  setLanguage: (lang: "en" | "ta" | "hi") => void;
  setSocketConnected: (connected: boolean) => void;
  addLog: (log: Omit<LogEntry, "id" | "time">) => void;
  setEmergencyPopup: (show: boolean) => void;
}

let logIdCounter = 100;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      sensorData: mockSensorData,
      emergencyActive: false,
      emergencyType: "",
      serviceModeActive: false,
      sidebarCollapsed: false,
      vehicleType: "Car",
      theme: "dark",
      language: "en",
      socketConnected: false,
      logs: mockLogs,
      showEmergencyPopup: false,

      login: (email, name) => {
        set({
          isAuthenticated: true,
          user: {
            name,
            email,
            phone: "+91 98765 43210",
            vehicleType: "Car",
            vehicleModel: "Honda City 2024",
            vehiclePlate: "TN 01 AB 1234",
          },
        });
        get().addLog({ type: "AUTH", message: `User ${name} authenticated successfully`, color: "cyan" });
      },

      logout: () => {
        get().addLog({ type: "AUTH", message: "User logged out", color: "orange" });
        set({ isAuthenticated: false, user: null });
      },

      updateSensorData: (data) => {
        set((state) => ({ sensorData: { ...state.sensorData, ...data } }));
      },

      setEmergency: (active, type = "") => {
        set({ emergencyActive: active, emergencyType: type });
        if (active) {
          get().addLog({ type: "EMERGENCY", message: `🚨 EMERGENCY TRIGGERED — ${type}`, color: "red" });
        }
      },

      toggleServiceMode: () => {
        const next = !get().serviceModeActive;
        set({ serviceModeActive: next });
        get().addLog({
          type: "SERVICE",
          message: next ? "⚙️ Service Mode ACTIVATED — Accident detection disabled" : "✅ Service Mode DEACTIVATED — Monitoring resumed",
          color: next ? "orange" : "green",
        });
      },

      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setVehicleType: (type) => set({ vehicleType: type }),
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setSocketConnected: (socketConnected) => set({ socketConnected }),

      addLog: (log) => {
        const now = new Date();
        const time = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}:${String(now.getSeconds()).padStart(2,"0")}`;
        const entry: LogEntry = { id: String(++logIdCounter), time, ...log };
        set((state) => ({ logs: [entry, ...state.logs].slice(0, 200) }));
      },

      setEmergencyPopup: (show) => set({ showEmergencyPopup: show }),
    }),
    {
      name: "roadsos-store",
      partialize: (state) => ({
        vehicleType: state.vehicleType,
        theme: state.theme,
        language: state.language,
        serviceModeActive: state.serviceModeActive,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
