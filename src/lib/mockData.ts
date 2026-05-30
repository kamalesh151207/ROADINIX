// Mock data for RoadSOS demo - simulates real IoT sensor data

export const mockSensorData = {
  speed: 72,
  shock: 0.2,
  fire: false,
  smoke: 0.05,
  fuel: 68,
  engineTemp: 87,
  tirePressure: { fl: 32, fr: 31, rl: 33, rr: 32 },
  helmet: true,
  tiltAngle: 2.3,
  battery: 87,
  gpsSignal: 94,
  aiConfidence: 12,
  sensorHealth: 98,
  internetConnected: true,
  mqttConnected: true,
  driverFatigue: 15,
  latitude: 13.0827,
  longitude: 80.2707,
};

export const mockAccidentHistory = [
  { id: "ACC-001", date: "2026-05-20", time: "14:23", location: "NH-44, Chennai", severity: "High", type: "Collision", aiScore: 94, dispatched: ["Ambulance", "Police"], status: "Resolved" },
  { id: "ACC-002", date: "2026-05-15", time: "09:11", location: "OMR Road, Chennai", severity: "Medium", type: "Rollover", aiScore: 76, dispatched: ["Ambulance"], status: "Resolved" },
  { id: "ACC-003", date: "2026-05-10", time: "22:45", location: "ECR, Chennai", severity: "Low", type: "Hard Brake", aiScore: 43, dispatched: [], status: "False Alarm" },
  { id: "ACC-004", date: "2026-04-28", time: "07:30", location: "Anna Salai, Chennai", severity: "High", type: "Fire", aiScore: 98, dispatched: ["Ambulance", "Police", "Fire Engine"], status: "Resolved" },
];

export const mockTelemetryHistory = Array.from({ length: 30 }, (_, i) => ({
  time: `${String(23 - Math.floor(i / 2)).padStart(2, "0")}:${i % 2 === 0 ? "00" : "30"}`,
  speed: Math.floor(60 + Math.random() * 40),
  engineTemp: Math.floor(80 + Math.random() * 20),
  fuel: Math.floor(65 + Math.random() * 10),
  shock: parseFloat((Math.random() * 0.5).toFixed(2)),
  smoke: parseFloat((Math.random() * 0.1).toFixed(3)),
})).reverse();

export const mockEmergencyContacts = [
  { name: "Priya Sharma", relation: "Spouse", phone: "+91 98765 43210" },
  { name: "Dr. Ramesh", relation: "Family Doctor", phone: "+91 94444 55555" },
  { name: "Emergency", relation: "National Emergency", phone: "112" },
];

export const mockLogs: LogEntry[] = [
  { id: "1", time: "23:01:12", type: "AUTH", message: "User authenticated successfully", color: "cyan" },
  { id: "2", time: "23:01:15", type: "GPS", message: "GPS lock acquired — Lat: 13.0827, Lng: 80.2707", color: "green" },
  { id: "3", time: "23:01:18", type: "MQTT", message: "MQTT broker connected — ESP32 device online", color: "cyan" },
  { id: "4", time: "23:01:20", type: "SENSOR", message: "All sensors nominal — Speed: 72 km/h, Temp: 87°C", color: "green" },
  { id: "5", time: "23:01:45", type: "AI", message: "AI monitoring active — Confidence threshold: 85%", color: "purple" },
  { id: "6", time: "23:02:10", type: "SENSOR", message: "Fuel level: 68% — Normal range", color: "green" },
  { id: "7", time: "23:02:30", type: "GPS", message: "Location update — Speed: 74 km/h heading North", color: "green" },
];

export interface LogEntry {
  id: string;
  time: string;
  type: string;
  message: string;
  color: "cyan" | "green" | "red" | "orange" | "purple" | "yellow";
}

export const nearbyHospitals = [
  { name: "Apollo Hospitals", lat: 13.0569, lng: 80.2425, distance: "3.2 km", eta: "8 min" },
  { name: "Fortis Malar", lat: 13.0012, lng: 80.2565, distance: "5.1 km", eta: "12 min" },
  { name: "MIOT Hospitals", lat: 13.0358, lng: 80.1762, distance: "7.8 km", eta: "18 min" },
];

export const vehicleTypes = ["Car", "Bike"] as const;
export type VehicleType = typeof vehicleTypes[number];
