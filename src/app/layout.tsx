import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RoadSOS — AI Emergency Monitoring System",
  description: "Futuristic AI + IoT emergency monitoring platform for real-time vehicle telemetry, crash detection, and emergency dispatch.",
  keywords: "emergency monitoring, IoT, AI, vehicle safety, GPS tracking, accident detection",
  authors: [{ name: "RoadSOS" }],
  openGraph: {
    title: "RoadSOS — AI Emergency Monitoring System",
    description: "Real-time AI-powered emergency response platform",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#050a14" />
      </head>
      <body className="antialiased bg-dark-900 text-slate-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
