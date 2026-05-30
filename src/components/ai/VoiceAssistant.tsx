"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/store";

function AudioWaveVisualizer({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const resize = () => {
      if (canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = 36;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      // Draw multi-layered sine waves
      const waves = [
        { amplitude: centerY * 0.45, frequency: 0.08, speed: 0.12, color: "rgba(139, 92, 246, 0.4)" }, // Purple
        { amplitude: centerY * 0.35, frequency: 0.05, speed: -0.08, color: "rgba(255, 42, 133, 0.5)" }, // Crimson
        { amplitude: centerY * 0.25, frequency: 0.12, speed: 0.16, color: "rgba(6, 182, 212, 0.6)" }, // Blue
      ];

      waves.forEach((w) => {
        ctx.beginPath();
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 1.5;

        for (let x = 0; x < width; x++) {
          const y = centerY + Math.sin(x * w.frequency + phase * w.speed) * w.amplitude;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      });

      phase += 1;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  return <canvas ref={canvasRef} className="w-full h-9 block opacity-90 rounded-lg mt-2" />;
}

export default function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [feedback, setFeedback] = useState("");
  const recognitionRef = useRef<any>(null);
  const { sensorData, setEmergency, setEmergencyPopup, toggleServiceMode, addLog, serviceModeActive } = useAppStore();

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check speech recognition support
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-IN";

      rec.onstart = () => {
        setIsListening(true);
        setFeedback("Listening for command...");
      };

      rec.onresult = (event: any) => {
        const resultText = event.results[0][0].transcript.toLowerCase();
        setTranscript(resultText);
        handleVoiceCommand(resultText);
      };

      rec.onerror = (e: any) => {
        console.error("Speech error", e);
        setIsListening(false);
        setFeedback("Failed to understand. Try again.");
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, [sensorData]);

  const speak = (text: string) => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      // Cancel existing speech
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
      setFeedback(text);
    }
  };

  const handleVoiceCommand = (command: string) => {
    addLog({ type: "AI", message: `🎙️ Voice command: "${command}"`, color: "purple" });

    if (command.includes("speed") || command.includes("fast")) {
      speak(`Your current speed is ${sensorData.speed} kilometers per hour.`);
    } else if (command.includes("fuel") || command.includes("range")) {
      speak(
        `Fuel level is ${sensorData.fuel} percent. Estimated range is ${Math.round(
          sensorData.fuel * 8
        )} kilometers.`
      );
    } else if (command.includes("temperature") || command.includes("temp")) {
      speak(`Engine temperature is nominal at ${sensorData.engineTemp} degrees Celsius.`);
    } else if (command.includes("battery")) {
      speak(`Battery health is ${Math.round(sensorData.battery)} percent.`);
    } else if (command.includes("service") || command.includes("maintenance")) {
      toggleServiceMode();
      speak("Toggling service mode configuration.");
    } else if (command.includes("help") || command.includes("emergency") || command.includes("sos")) {
      if (serviceModeActive) {
        speak("Emergency trigger is disabled because the system is in service mode.");
        addLog({ type: "AI", message: "⚠️ Voice emergency trigger blocked — Service Mode is Active", color: "orange" });
      } else {
        speak("Emergency triggered. Activating response protocol immediately.");
        setEmergencyPopup(true);
      }
    } else if (command.includes("cancel") || command.includes("clear") || command.includes("safe")) {
      setEmergency(false);
      setEmergencyPopup(false);
      speak("Emergency cleared. System returning to standby.");
    } else if (command.includes("status") || command.includes("systems")) {
      const state = sensorData.shock > 0.3 ? "Critical shock spikes" : "Nominal";
      speak(
        `All systems operating within normal parameters. GPS signal is ${sensorData.gpsSignal} percent. Core state is ${state}.`
      );
    } else {
      speak("Command not recognized. Try asking for speed, fuel, temperature, or system status.");
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  return (
    <>
      {/* Voice floating panel & button */}
      <div className="fixed bottom-6 right-24 z-50 flex items-center gap-3">
        <AnimatePresence>
          {(isListening || feedback) && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              className="p-4 rounded-2xl border border-neon-purple/35 text-xs font-mono text-purple-300 w-64 shadow-xl"
              style={{
                background: "rgba(5, 10, 20, 0.95)",
                boxShadow: "0 0 20px rgba(191, 0, 255, 0.25)",
              }}
            >
              {isListening ? (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 font-bold text-white">
                    <span className="w-2.5 h-2.5 rounded-full bg-neon-purple animate-pulse" />
                    <span>JARVIS ASSISTANT</span>
                  </div>
                  <span className="text-slate-400 italic">"{transcript || "Listening for systems query..."}"</span>
                  <AudioWaveVisualizer active={isListening} />
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Jarvis Alert</div>
                  <span className="text-slate-200">{feedback}</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative">
          {/* Wave animation rings */}
          {isListening &&
            [1, 2].map((i) => (
              <motion.div
                key={i}
                className="absolute inset-0 rounded-2xl border border-neon-purple/40 pointer-events-none"
                initial={{ scale: 1, opacity: 0.8 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{
                  repeat: Infinity,
                  duration: 1.5,
                  delay: i * 0.5,
                  ease: "easeOut",
                }}
              />
            ))}

          <motion.button
            onClick={toggleListening}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl cursor-pointer"
            style={{
              background: isListening
                ? "linear-gradient(135deg, rgba(191,0,255,0.35), rgba(255,0,85,0.35))"
                : "linear-gradient(135deg, rgba(191,0,255,0.15), rgba(0,245,255,0.15))",
              border: isListening
                ? "1px solid rgba(255,0,85,0.6)"
                : "1px solid rgba(191,0,255,0.4)",
              boxShadow: isListening
                ? "0 0 20px rgba(255,0,85,0.4)"
                : "0 0 20px rgba(191,0,255,0.25)",
            }}
          >
            <span className="text-xl" style={{ textShadow: "0 0 4px rgba(255,255,255,0.5)" }}>
              {isListening ? "🎙️" : "🎤"}
            </span>
          </motion.button>
        </div>
      </div>
    </>
  );
}
