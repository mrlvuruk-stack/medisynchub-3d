"use client";

import React, { useEffect, useRef, useState } from "react";
import { Activity, Heart, ShieldAlert, Cpu, Radio, TrendingUp, Zap } from "lucide-react";

export default function DashboardPreview() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [heartRate, setHeartRate] = useState(72);
  const [spo2, setSpo2] = useState(98);
  const [riskIndex, setRiskIndex] = useState(8.4);
  const [events, setEvents] = useState<string[]>([
    "System Initialized. Active sync established.",
    "Ventilator-4 telemetry linked successfully.",
    "AI Predictive Analytics: Patient risk index stable.",
  ]);

  // Telemetry sweeping ECG logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set dimensions
    const width = 600;
    const height = 120;
    canvas.width = width;
    canvas.height = height;

    let x = 0;
    const points: number[] = new Array(width).fill(height / 2);
    let animationId: number;

    // Define standard heartbeat waveform (QRS complex)
    const getHeartbeatY = (pos: number) => {
      const mid = height / 2;
      const cycle = pos % 100;

      if (cycle > 20 && cycle < 25) {
        // P-wave (small bump up)
        return mid - 8;
      }
      if (cycle >= 25 && cycle < 28) {
        // Flat before QRS
        return mid;
      }
      if (cycle === 29) {
        // Q-wave (dip down)
        return mid + 12;
      }
      if (cycle === 30) {
        // R-wave (sharp spike up)
        return mid - 45;
      }
      if (cycle === 31) {
        // S-wave (sharp spike down)
        return mid + 35;
      }
      if (cycle >= 32 && cycle < 35) {
        // Flat before T
        return mid;
      }
      if (cycle >= 35 && cycle < 43) {
        // T-wave (wider bump up)
        return mid - 12;
      }
      return mid; // Baseline
    };

    const draw = () => {
      ctx.fillStyle = "rgba(10, 10, 12, 0.15)"; // Sweeping fade effect
      ctx.fillRect(0, 0, width, height);

      // Draw subtle grid overlay
      ctx.strokeStyle = "rgba(0, 214, 255, 0.03)";
      ctx.lineWidth = 1;
      for (let i = 0; i < width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let i = 0; i < height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(width, i);
        ctx.stroke();
      }

      // Calculate next value
      const yVal = getHeartbeatY(x);
      points[x] = yVal;

      // Draw active telemetry path
      ctx.strokeStyle = "#00FFA3";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "#00FFA3";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      
      // We sweep across and draw a line segment
      const drawWidth = 6;
      const startX = Math.max(0, x - 100);
      
      ctx.moveTo(startX, points[startX]);
      for (let i = startX; i <= x; i++) {
        ctx.lineTo(i, points[i]);
      }
      ctx.stroke();
      
      // Draw sweeping dot
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(x, yVal, 4, 0, Math.PI * 2);
      ctx.fill();

      // Reset shadow blur for other drawings
      ctx.shadowBlur = 0;

      // Move sweep index
      x = (x + 2) % width;
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  // Simulating active telemetry readouts changing
  useEffect(() => {
    const interval = setInterval(() => {
      // Random heart rate drift
      setHeartRate((prev) => {
        const drift = Math.random() > 0.5 ? 1 : -1;
        const next = prev + drift;
        return next > 82 ? 80 : next < 68 ? 70 : next;
      });

      // SpO2 fluctuated slightly
      setSpo2((prev) => {
        if (Math.random() > 0.85) {
          return prev === 98 ? 99 : 98;
        }
        return prev;
      });

      // Risk index drift
      setRiskIndex((prev) => {
        const delta = (Math.random() - 0.5) * 0.2;
        const next = Math.max(1.0, Math.min(15.0, prev + delta));
        return parseFloat(next.toFixed(1));
      });

      // Event logs simulation
      if (Math.random() > 0.75) {
        const logTemplates = [
          "ECG telemetry signal calibrated.",
          "Oxygen perfusion saturation stabilized.",
          "MediSync Core Hub refreshed sync state.",
          "Neural risk prediction recalculated. Status: Safe.",
          "Emergency escalation route verified.",
        ];
        const newLog = `[AI Platform] ${logTemplates[Math.floor(Math.random() * logTemplates.length)]}`;
        
        setEvents((prev) => {
          const updated = [newLog, ...prev];
          return updated.slice(0, 4); // Keep last 4 logs
        });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-4xl glass-panel-cyan rounded-xl overflow-hidden p-6 relative">
      {/* Absolute background accent */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-med-cyan/5 rounded-full blur-3xl pointer-events-none" />
      
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-4 mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-med-green rounded-full animate-ping" />
            <span className="font-mono text-xs text-med-cyan tracking-widest uppercase">
              LIVE SYSTEM FEED
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white/95 mt-1 font-display">
            MediSync ICU Analytics Node: Zone 4B
          </h2>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/70 font-mono">
            <Radio className="w-3.5 h-3.5 text-med-cyan animate-pulse" />
            <span>SYNCED: 4 DEVICES</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-med-blue/10 border border-med-blue/30 text-xs text-med-cyan font-mono">
            <Cpu className="w-3.5 h-3.5" />
            <span>AI ENGINE ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Telemetry Waveform (Left/Center Column) */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-[#0A0A0C] border border-white/5 rounded-lg p-4 relative">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2 text-xs font-mono text-white/50">
                <Activity className="w-3.5 h-3.5 text-med-green" />
                <span>ECG TELEMETRY - SENSOR LEAD II</span>
              </div>
              <span className="font-mono text-xs text-med-green">REAL-TIME</span>
            </div>
            
            <div className="w-full bg-[#050505] border border-white/5 rounded overflow-hidden flex items-center justify-center">
              <canvas ref={canvasRef} className="w-full h-[120px]" />
            </div>
          </div>
          
          {/* AI Log Feed */}
          <div className="bg-[#0A0A0C]/50 border border-white/5 rounded-lg p-4">
            <h4 className="text-xs font-mono text-white/40 mb-3 tracking-wider uppercase flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-med-cyan" />
              Sync Events & Predictions
            </h4>
            <div className="space-y-2.5 font-mono text-[11px] leading-relaxed">
              {events.map((evt, idx) => (
                <div key={idx} className="flex gap-2 text-white/70 items-start border-l border-med-cyan/30 pl-2">
                  <span className="text-med-cyan">▶</span>
                  <span>{evt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Real-time Vitals Sidebar (Right Column) */}
        <div className="flex flex-col gap-4">
          
          {/* Heart Rate Vitals */}
          <div className="bg-[#0A0A0C] border border-white/5 rounded-lg p-4 flex justify-between items-center">
            <div>
              <span className="text-xs text-white/40 font-mono tracking-wider block uppercase">
                HEART RATE
              </span>
              <span className="text-3xl font-bold text-white/90 font-display mt-1 block">
                {heartRate} <span className="text-xs font-mono text-white/30 font-normal">BPM</span>
              </span>
            </div>
            <div className="p-3 bg-med-green/10 rounded-full border border-med-green/20">
              <Heart className="w-6 h-6 text-med-green animate-pulse" />
            </div>
          </div>

          {/* SpO2 Oxygen */}
          <div className="bg-[#0A0A0C] border border-white/5 rounded-lg p-4 flex justify-between items-center">
            <div>
              <span className="text-xs text-white/40 font-mono tracking-wider block uppercase">
                SpO2 (OXYGEN)
              </span>
              <span className="text-3xl font-bold text-white/90 font-display mt-1 block">
                {spo2}%
              </span>
            </div>
            <div className="p-3 bg-med-cyan/10 rounded-full border border-med-cyan/20">
              <Activity className="w-6 h-6 text-med-cyan" />
            </div>
          </div>

          {/* AI Critical Care Risk Index */}
          <div className="bg-[#0A0A0C] border border-white/5 rounded-lg p-4 flex justify-between items-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-med-blue/5 rounded-full blur-xl" />
            <div>
              <span className="text-xs text-white/40 font-mono tracking-wider block uppercase">
                AI ESCALATION RISK
              </span>
              <span className="text-3xl font-bold text-med-green font-display mt-1 block flex items-center gap-1.5">
                {riskIndex}%
                <TrendingUp className="w-4 h-4 text-med-green" />
              </span>
            </div>
            <div className="p-3 bg-white/5 rounded-full border border-white/10">
              <ShieldAlert className="w-6 h-6 text-white/50" />
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
