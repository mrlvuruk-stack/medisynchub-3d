"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";
import Lenis from "lenis";
import { 
  Activity, 
  Heart, 
  ShieldAlert, 
  CheckCircle2, 
  Cpu, 
  Radio, 
  ArrowRight, 
  ChevronDown, 
  Zap, 
  Settings, 
  Share2, 
  Layers, 
  Sliders, 
  FileText, 
  Play
} from "lucide-react";

import DeviceCanvas from "@/components/DeviceCanvas";
import MedicalGridOverlay from "@/components/MedicalGridOverlay";
import DashboardPreview from "@/components/DashboardPreview";

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState<"hero" | "problem" | "architecture" | "teardown" | "dashboard" | "cta">("hero");
  const [navBlurred, setNavBlurred] = useState(false);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth exponential easeOut
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Watch scroll to toggle navbar backdrop blur
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setNavBlurred(true);
      } else {
        setNavBlurred(false);
      }
    };
    window.addEventListener("scroll", handleScroll);

    return () => {
      lenis.destroy();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Frame sequence scroll integration
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
    restDelta: 0.001
  });

  // Listen to scroll progress to update current active stage name
  useEffect(() => {
    const unsubscribe = smoothProgress.on("change", (latest) => {
      if (latest < 0.18) {
        setActiveStage("hero");
      } else if (latest >= 0.18 && latest < 0.38) {
        setActiveStage("problem");
      } else if (latest >= 0.38 && latest < 0.60) {
        setActiveStage("architecture");
      } else if (latest >= 0.60 && latest < 0.78) {
        setActiveStage("teardown");
      } else if (latest >= 0.78 && latest < 0.94) {
        setActiveStage("dashboard");
      } else {
        setActiveStage("cta");
      }
    });
    return () => unsubscribe();
  }, [smoothProgress]);

  // Stage 1: Hero Animations
  const heroOpacity = useTransform(smoothProgress, [0, 0.14, 0.18], [1, 1, 0]);
  const heroY = useTransform(smoothProgress, [0, 0.14, 0.18], [0, -40, -100]);

  // Stage 2: Problem Animations
  const problemOpacity = useTransform(smoothProgress, [0.18, 0.22, 0.34, 0.38], [0, 1, 1, 0]);
  const problemY = useTransform(smoothProgress, [0.18, 0.22, 0.34, 0.38], [80, 0, 0, -80]);

  // Stage 3: Architecture Animations
  const archOpacity = useTransform(smoothProgress, [0.38, 0.42, 0.56, 0.60], [0, 1, 1, 0]);
  const archY = useTransform(smoothProgress, [0.38, 0.42, 0.56, 0.60], [80, 0, 0, -80]);

  // Stage 4: Teardown Tech Specs Animations
  const teardownOpacity = useTransform(smoothProgress, [0.60, 0.64, 0.74, 0.78], [0, 1, 1, 0]);
  const teardownY = useTransform(smoothProgress, [0.60, 0.64, 0.74, 0.78], [80, 0, 0, -80]);

  // Stage 5: Live Dashboard Animations
  const dashboardOpacity = useTransform(smoothProgress, [0.78, 0.82, 0.92, 0.96], [0, 1, 1, 0]);
  const dashboardY = useTransform(smoothProgress, [0.78, 0.82, 0.92, 0.96], [80, 0, 0, -80]);

  // Stage 6: CTA Animations
  const ctaOpacity = useTransform(smoothProgress, [0.94, 0.97, 1], [0, 1, 1]);
  const ctaY = useTransform(smoothProgress, [0.94, 0.97, 1], [80, 0, 0]);

  // Translate 3D device canvas frame index mapping
  // Stage 1 (Hero): Frames 0-80
  // Stage 2 (Problem): Frames 80-140
  // Stage 3 (Architecture): Frames 140-200
  // Stage 4 (Teardown): Frames 200-260
  // Stage 5 (Dashboard): Frames 260-300
  
  // Interactive navigation click handler
  const scrollToPercent = (percent: number) => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: totalHeight * percent,
      behavior: "smooth"
    });
  };

  return (
    <div className="relative bg-[#050505] text-white/90 selection:bg-med-blue selection:text-white min-h-screen">
      
      {/* 1. Translucent Apple-Style Navbar */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 h-14 border-b transition-all duration-500 flex items-center justify-between px-6 md:px-12 ${
          navBlurred 
            ? "bg-[#050505]/75 backdrop-blur-md border-white/5" 
            : "bg-transparent border-transparent"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToPercent(0)}>
          <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-med-blue to-med-cyan flex items-center justify-center p-1">
            <Activity className="w-full h-full text-white" />
          </div>
          <span className="font-display font-semibold tracking-wider text-sm uppercase text-white">
            MediSync
          </span>
        </div>

        {/* Links */}
        <div className="hidden md:flex items-center gap-8 text-xs font-mono tracking-widest text-white/50">
          <button 
            onClick={() => scrollToPercent(0)} 
            className={`hover:text-white transition-colors uppercase ${activeStage === "hero" ? "text-med-cyan font-semibold" : ""}`}
          >
            Overview
          </button>
          <button 
            onClick={() => scrollToPercent(0.25)} 
            className={`hover:text-white transition-colors uppercase ${activeStage === "problem" ? "text-med-cyan font-semibold" : ""}`}
          >
            Telemetry Challenge
          </button>
          <button 
            onClick={() => scrollToPercent(0.48)} 
            className={`hover:text-white transition-colors uppercase ${activeStage === "architecture" ? "text-med-cyan font-semibold" : ""}`}
          >
            Architecture
          </button>
          <button 
            onClick={() => scrollToPercent(0.68)} 
            className={`hover:text-white transition-colors uppercase ${activeStage === "teardown" ? "text-med-cyan font-semibold" : ""}`}
          >
            ICU Specs
          </button>
          <button 
            onClick={() => scrollToPercent(0.85)} 
            className={`hover:text-white transition-colors uppercase ${activeStage === "dashboard" ? "text-med-cyan font-semibold" : ""}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => scrollToPercent(0.98)} 
            className={`hover:text-white transition-colors uppercase ${activeStage === "cta" ? "text-med-cyan font-semibold" : ""}`}
          >
            Contact
          </button>
        </div>

        {/* Right CTA */}
        <div>
          <button 
            onClick={() => scrollToPercent(0.98)} 
            className="text-xs font-mono font-semibold tracking-widest bg-gradient-to-r from-med-blue to-med-cyan hover:from-med-cyan hover:to-med-blue text-white px-5 py-2 rounded-full shadow-lg hover:shadow-med-blue/20 transition-all duration-300 transform active:scale-95"
          >
            REQUEST DEMO
          </button>
        </div>
      </nav>

      {/* 2. Main Sticky Scroll Storytelling Section */}
      <div ref={containerRef} className="relative w-full h-[650vh]">
        
        {/* Sticky Viewport Container */}
        <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between">
          
          {/* Background Layers */}
          <div className="absolute inset-0 bg-[#050505] tech-grid opacity-30 z-0 pointer-events-none" />
          <div className="absolute inset-0 bg-scanline pointer-events-none z-10" />
          <div className="absolute top-1/4 left-1/4 w-[40vw] h-[40vw] bg-med-blue/5 rounded-full blur-3xl pointer-events-none z-0" />
          
          {/* Real-time 3D Particle Network overlay */}
          <MedicalGridOverlay />

          {/* Central 3D Device Rendering Scene */}
          <div 
            className={`absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none transition-all duration-1000 z-10 ${
              activeStage === "dashboard" 
                ? "md:w-1/2 md:translate-x-[-12%] opacity-60" 
                : activeStage === "cta"
                ? "scale-[0.85] translate-y-[15vh] opacity-30"
                : "w-full"
            }`}
          >
            <DeviceCanvas scrollProgress={smoothProgress} />
          </div>

          {/* ============================================================== */}
          {/* STAGE 1: HERO OVERLAY (Scroll: 0% - 15%) */}
          {/* ============================================================== */}
          <motion.div 
            style={{ opacity: heroOpacity, y: heroY }}
            className="absolute inset-0 flex flex-col items-center justify-between py-24 px-6 text-center z-20 pointer-events-none"
          >
            {/* Header / Intro */}
            <div className="max-w-3xl mt-16 md:mt-24 pointer-events-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono tracking-widest text-med-cyan mb-6 uppercase">
                <Cpu className="w-3.5 h-3.5" />
                Next-Gen ICU Intelligence Ecosystem
              </div>
              
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight font-display text-white">
                The Intelligence Layer <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white/80 to-med-blue">
                  for Modern Critical Care
                </span>
              </h1>
              
              <p className="text-sm md:text-lg text-white/60 max-w-2xl mx-auto mt-6 leading-relaxed">
                MediSync connects ICU devices, hospital systems, telemetry networks, and real-time AI analytics into one mission-critical emergency ecosystem.
              </p>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
                <button 
                  onClick={() => scrollToPercent(0.22)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-[#050505] font-semibold text-sm px-7 py-3 rounded-full hover:bg-white/90 transition-all cursor-pointer transform active:scale-95"
                >
                  Explore Platform
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => scrollToPercent(0.85)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium text-sm px-7 py-3 rounded-full transition-all cursor-pointer transform active:scale-95"
                >
                  <Play className="w-4 h-4 text-med-cyan fill-med-cyan" />
                  Watch System Overview
                </button>
              </div>
            </div>

            {/* Scroll Indicator */}
            <div className="flex flex-col items-center gap-1.5 animate-bounce font-mono text-[10px] tracking-widest text-white/30">
              <span>SCROLL TO REVEAL</span>
              <ChevronDown className="w-4 h-4" />
            </div>
          </motion.div>

          {/* ============================================================== */}
          {/* STAGE 2: THE PROBLEM (Scroll: 18% - 38%) */}
          {/* ============================================================== */}
          <motion.div 
            style={{ opacity: problemOpacity, y: problemY }}
            className="absolute inset-0 flex items-center z-20 px-6 md:px-16 lg:px-24 pointer-events-none"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 w-full gap-8">
              
              {/* Text Area */}
              <div className="flex flex-col justify-center max-w-lg pointer-events-auto">
                <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest text-red-500 mb-4 uppercase">
                  <ShieldAlert className="w-4 h-4" />
                  The Fragmented Care Crisis
                </div>
                
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-white leading-tight">
                  Critical care systems were never designed to work together.
                </h2>
                
                <p className="text-sm md:text-base text-white/60 mt-6 leading-relaxed">
                  In critical care units, patient equipment operates in isolation. Ventilators, bedside telemetry, and infusion pumps exist as disconnected nodes. The result is delayed medical responses, alarm fatigue, and manual workflows.
                </p>
              </div>

              {/* Connected/Disconnected Nodes Representation */}
              <div className="flex flex-col justify-center items-end gap-3 pointer-events-auto max-w-sm ml-auto w-full">
                <div className="text-xs font-mono text-white/40 tracking-wider mb-2 self-start md:self-end">
                  ISOLATED ICU NODE STATUS:
                </div>
                
                <div className="w-full glass-panel border-red-500/10 p-4 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                    <span className="font-mono text-xs font-semibold">Ventilator Flow Telemetry</span>
                  </div>
                  <span className="text-[10px] font-mono bg-red-500/10 text-red-400 px-2 py-0.5 rounded">UNSYNCHRONIZED</span>
                </div>

                <div className="w-full glass-panel border-red-500/10 p-4 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                    <span className="font-mono text-xs font-semibold">ECG Waveform Stream</span>
                  </div>
                  <span className="text-[10px] font-mono bg-red-500/10 text-red-400 px-2 py-0.5 rounded">ISOLATED NODE</span>
                </div>

                <div className="w-full glass-panel border-red-500/10 p-4 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                    <span className="font-mono text-xs font-semibold">Syringe Infusion Volumetric</span>
                  </div>
                  <span className="text-[10px] font-mono bg-red-500/10 text-red-400 px-2 py-0.5 rounded">OFF-GRID FEED</span>
                </div>
              </div>

            </div>
          </motion.div>

          {/* ============================================================== */}
          {/* STAGE 3: HOW MEDISYNC WORKS (Scroll: 38% - 60%) */}
          {/* ============================================================== */}
          <motion.div 
            style={{ opacity: archOpacity, y: archY }}
            className="absolute inset-0 flex items-center z-20 px-6 md:px-16 lg:px-24 pointer-events-none"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 w-full gap-8">
              
              {/* Connected Nodes Representation (Left) */}
              <div className="hidden md:flex flex-col justify-center items-start gap-3 pointer-events-auto max-w-sm mr-auto w-full">
                <div className="text-xs font-mono text-white/40 tracking-wider mb-2">
                  MEDISYNC HUD SYNCHRONIZED:
                </div>
                
                <div className="w-full glass-panel-green p-4 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-med-green rounded-full animate-ping" />
                    <span className="font-mono text-xs font-semibold">Ventilator Flow Telemetry</span>
                  </div>
                  <span className="text-[10px] font-mono bg-med-green/10 text-med-green px-2 py-0.5 rounded">ACTIVE SYNC</span>
                </div>

                <div className="w-full glass-panel-green p-4 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-med-green rounded-full animate-ping" />
                    <span className="font-mono text-xs font-semibold">ECG Waveform Stream</span>
                  </div>
                  <span className="text-[10px] font-mono bg-med-green/10 text-med-green px-2 py-0.5 rounded">SECURED ANALYTICS</span>
                </div>

                <div className="w-full glass-panel-green p-4 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 bg-med-green rounded-full animate-ping" />
                    <span className="font-mono text-xs font-semibold">Syringe Infusion Volumetric</span>
                  </div>
                  <span className="text-[10px] font-mono bg-med-green/10 text-med-green px-2 py-0.5 rounded">CONNECTED</span>
                </div>
              </div>

              {/* Text Area (Right) */}
              <div className="flex flex-col justify-center max-w-lg ml-auto pointer-events-auto">
                <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest text-med-green mb-4 uppercase">
                  <Zap className="w-4 h-4" />
                  Neural Infrastructure
                </div>
                
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-white leading-tight">
                  One real-time neural care ecosystem.
                </h2>
                
                <p className="text-sm md:text-base text-white/60 mt-6 leading-relaxed">
                  MediSync Hub acts as a hardware translator. It communicates directly with existing ventilators, telemetry lines, and hospital servers. The hub automatically standardizes raw data, feeding it directly into the AI intelligence layer for real-time analysis.
                </p>
              </div>

            </div>
          </motion.div>

          {/* ============================================================== */}
          {/* STAGE 4: TEARDOWN TECH SPECS (Scroll: 60% - 78%) */}
          {/* ============================================================== */}
          <motion.div 
            style={{ opacity: teardownOpacity, y: teardownY }}
            className="absolute inset-0 flex flex-col justify-center z-20 px-6 md:px-16 lg:px-24 pointer-events-none"
          >
            <div className="w-full max-w-xl mb-8 pointer-events-auto">
              <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest text-med-cyan mb-4 uppercase">
                <Settings className="w-4 h-4 animate-spin" />
                TECHNICAL HARDWARE TEARDOWN
              </div>
              
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-white leading-tight">
                Built from the inside out for mission-critical care.
              </h2>
            </div>

            {/* Floating Specs HUD around the device */}
            <div className="relative w-full h-[50vh] pointer-events-auto">
              
              {/* Spec 1: Top-Left */}
              <div className="absolute top-[10%] left-[5%] md:left-[10%] max-w-[200px] border-l-2 border-med-cyan/40 pl-3">
                <h4 className="font-mono text-xs font-bold text-white tracking-widest uppercase">
                  AI CO-PROCESSOR
                </h4>
                <p className="text-[10px] text-white/50 mt-1 leading-normal">
                  Dual-neural Edge computing co-processor running real-time patient risk models locally.
                </p>
              </div>

              {/* Spec 2: Bottom-Left */}
              <div className="absolute bottom-[10%] left-[5%] md:left-[10%] max-w-[200px] border-l-2 border-med-green/40 pl-3">
                <h4 className="font-mono text-xs font-bold text-white tracking-widest uppercase">
                  VOLUMETRIC OPTICS
                </h4>
                <p className="text-[10px] text-white/50 mt-1 leading-normal">
                  Optoelectronic sensors tracking micron-level fluid fluctuations in infusion loops.
                </p>
              </div>

              {/* Spec 3: Top-Right */}
              <div className="absolute top-[10%] right-[5%] md:right-[10%] max-w-[200px] border-r-2 border-med-cyan/40 pr-3 text-right">
                <h4 className="font-mono text-xs font-bold text-white tracking-widest uppercase">
                  SUB-1MS TELEMETRY
                </h4>
                <p className="text-[10px] text-white/50 mt-1 leading-normal">
                  Low-latency medical grade radio frequency for ultra-rapid device synchronization.
                </p>
              </div>

              {/* Spec 4: Bottom-Right */}
              <div className="absolute bottom-[10%] right-[5%] md:right-[10%] max-w-[200px] border-r-2 border-med-green/40 pr-3 text-right">
                <h4 className="font-mono text-xs font-bold text-white tracking-widest uppercase">
                  DUAL BACKUP BATTERIES
                </h4>
                <p className="text-[10px] text-white/50 mt-1 leading-normal">
                  Integrated backup batteries ensuring uninterrupted patient sync during facility power grid loss.
                </p>
              </div>

            </div>
          </motion.div>

          {/* ============================================================== */}
          {/* STAGE 5: THE LIVE DASHBOARD (Scroll: 78% - 94%) */}
          {/* ============================================================== */}
          <motion.div 
            style={{ opacity: dashboardOpacity, y: dashboardY }}
            className="absolute inset-0 flex items-center z-20 px-6 md:px-12 lg:px-24 pointer-events-none"
          >
            <div className="grid grid-cols-1 lg:grid-cols-5 w-full gap-8 items-center">
              
              {/* Text Area (Left 2 Columns) */}
              <div className="lg:col-span-2 flex flex-col justify-center max-w-md pointer-events-auto">
                <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest text-med-cyan mb-4 uppercase">
                  <Activity className="w-4 h-4 text-med-cyan" />
                  ICU CO-ORDINATION NODES
                </div>
                
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-white leading-tight">
                  Healthcare intelligence that thinks in real time.
                </h2>
                
                <p className="text-sm md:text-base text-white/60 mt-6 leading-relaxed">
                  Consolidate patient vitals, active telemetry feeds, emergency escalation routines, and clinical risks into a singular, holographic dashboard. Monitor multiple ICU beds and receive predictive alerts hours before critical decline.
                </p>
              </div>

              {/* Interactive Dashboard Element (Right 3 Columns) */}
              <div className="lg:col-span-3 flex justify-center items-center pointer-events-auto">
                <DashboardPreview />
              </div>

            </div>
          </motion.div>

          {/* ============================================================== */}
          {/* STAGE 6: FINAL CTA (Scroll: 94% - 100%) */}
          {/* ============================================================== */}
          <motion.div 
            style={{ opacity: ctaOpacity, y: ctaY }}
            className="absolute inset-0 flex flex-col items-center justify-center text-center z-20 px-6 pointer-events-none"
          >
            <div className="max-w-3xl pointer-events-auto">
              <h2 className="text-4xl sm:text-6xl md:text-8xl font-bold tracking-tight font-display text-white">
                Built for the Future <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-med-blue to-med-cyan">
                  of Critical Care
                </span>
              </h2>
              
              <p className="text-sm md:text-lg text-white/60 max-w-2xl mx-auto mt-6 leading-relaxed">
                MediSync transforms fragmented, legacy hospital systems into a unified, secure, and intelligent care network. Start synchronizing your ICU intelligence infrastructure today.
              </p>

              {/* Call to actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
                <button 
                  onClick={() => alert("Demo request successfully submitted to MediSync Core.")}
                  className="w-full sm:w-auto bg-gradient-to-r from-med-blue to-med-cyan text-white font-bold text-sm px-8 py-3.5 rounded-full hover:shadow-lg hover:shadow-med-blue/30 transition-all cursor-pointer transform active:scale-95"
                >
                  Book Technical Demo
                </button>
                <button 
                  onClick={() => alert("Downloading MediSync ICU Technical Whitepaper (PDF)...")}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium text-sm px-8 py-3.5 rounded-full transition-all cursor-pointer transform active:scale-95"
                >
                  <FileText className="w-4 h-4 text-med-cyan" />
                  Read Whitepaper
                </button>
              </div>

              {/* Contact Details & Email ID */}
              <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-6 text-xs font-mono text-white/40">
                <div className="flex items-center gap-2">
                  <span className="text-med-cyan">Email:</span>
                  <a href="mailto:uruk.health.care@gmail.com" className="text-white hover:text-med-cyan transition-colors underline decoration-med-cyan/30">
                    uruk.health.care@gmail.com
                  </a>
                </div>
                <div className="hidden md:block text-white/10">|</div>
                <div className="flex items-center gap-2">
                  <span className="text-med-cyan">WhatsApp:</span>
                  <a href="https://wa.me/9109475522" target="_blank" rel="noopener noreferrer" className="text-white hover:text-med-cyan transition-colors underline decoration-med-cyan/30">
                    +91 91094 75522
                  </a>
                </div>
                <div className="hidden md:block text-white/10">|</div>
                <div className="flex items-center gap-2">
                  <span className="text-med-cyan">Global Sync Line:</span>
                  <span className="text-white">+1 (800) 555-SYNC</span>
                </div>
                <div className="hidden md:block text-white/10">|</div>
                <div className="flex items-center gap-2">
                  <span className="text-med-cyan">HQ:</span>
                  <span className="text-white">San Francisco, CA</span>
                </div>
              </div>
            </div>

            {/* Server Status Indicators / Footer Info */}
            <div className="absolute bottom-10 left-6 right-6 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-white/5 pt-6 text-xs text-white/30 font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-med-green rounded-full animate-ping" />
                <span>SYSTEM STATUS: OPERATIONAL</span>
              </div>
              <div>
                <span>© {new Date().getFullYear()} MEDISYNC INC. SECURE MEDICAL INFRASTRUCTURE</span>
              </div>
            </div>
          </motion.div>

        </div>
      </div>

      {/* 3. Static Details / Feature Grid Section (Scrolls naturally after the sticky container) */}
      <section className="relative z-30 bg-[#0A0A0C] border-t border-white/5 py-32 px-6 md:px-12 lg:px-24">
        
        {/* Ambient glow decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[1px] bg-gradient-to-r from-transparent via-med-cyan/30 to-transparent" />
        <div className="absolute top-10 right-10 w-96 h-96 bg-med-blue/5 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="max-w-3xl mb-24">
          <div className="text-xs font-mono text-med-cyan tracking-widest mb-4 uppercase">
            ENTERPRISE PLATFORM CAPABILITIES
          </div>
          <h2 className="text-3xl md:text-5xl font-bold font-display text-white tracking-tight">
            Designed for zero failure. Engineered for maximum speed.
          </h2>
          <p className="text-sm md:text-base text-white/50 mt-4 max-w-2xl leading-relaxed">
            MediSync combines medical-grade security certification with clinical intelligence to support bedside care teams at scale.
          </p>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1 */}
          <div className="glass-panel hover:border-med-cyan/40 p-6 rounded-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="w-10 h-10 rounded-lg bg-med-cyan/10 border border-med-cyan/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Activity className="w-5 h-5 text-med-cyan" />
            </div>
            <h3 className="text-sm font-semibold tracking-wider font-mono text-white/95 uppercase">
              ICU Monitoring
            </h3>
            <p className="text-xs text-white/50 mt-3 leading-relaxed">
              Consolidated real-time vitals tracking with sub-millisecond network telemetry synchronization.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-panel hover:border-med-blue/40 p-6 rounded-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="w-10 h-10 rounded-lg bg-med-blue/10 border border-med-blue/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Sliders className="w-5 h-5 text-med-blue" />
            </div>
            <h3 className="text-sm font-semibold tracking-wider font-mono text-white/95 uppercase">
              Device Integration
            </h3>
            <p className="text-xs text-white/50 mt-3 leading-relaxed">
              Hardware translator modules compatible with 99.8% of global ICU monitors and life-support ventilators.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-panel hover:border-med-green/40 p-6 rounded-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="w-10 h-10 rounded-lg bg-med-green/10 border border-med-green/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Cpu className="w-5 h-5 text-med-green" />
            </div>
            <h3 className="text-sm font-semibold tracking-wider font-mono text-white/95 uppercase">
              AI Analytics
            </h3>
            <p className="text-xs text-white/50 mt-3 leading-relaxed">
              Local clinical risk indexes and pulmonary resistance trending generated continuously by edge ML.
            </p>
          </div>

          {/* Card 4 */}
          <div className="glass-panel hover:border-med-cyan/40 p-6 rounded-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="w-10 h-10 rounded-lg bg-med-cyan/10 border border-med-cyan/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-5 h-5 text-med-cyan" />
            </div>
            <h3 className="text-sm font-semibold tracking-wider font-mono text-white/95 uppercase">
              Predictive Care
            </h3>
            <p className="text-xs text-white/50 mt-3 leading-relaxed">
              Algorithmic forecasting alerts hospital coordination teams up to 6 hours before clinical degradation.
            </p>
          </div>

          {/* Card 5 */}
          <div className="glass-panel hover:border-med-blue/40 p-6 rounded-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="w-10 h-10 rounded-lg bg-med-blue/10 border border-med-blue/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Zap className="w-5 h-5 text-med-blue" />
            </div>
            <h3 className="text-sm font-semibold tracking-wider font-mono text-white/95 uppercase">
              Smart Alerts
            </h3>
            <p className="text-xs text-white/50 mt-3 leading-relaxed">
              Deduplicated and clinical-vetted alarms designed to eliminate caregiver fatigue and noise.
            </p>
          </div>

          {/* Card 6 */}
          <div className="glass-panel hover:border-med-green/40 p-6 rounded-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="w-10 h-10 rounded-lg bg-med-green/10 border border-med-green/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Share2 className="w-5 h-5 text-med-green" />
            </div>
            <h3 className="text-sm font-semibold tracking-wider font-mono text-white/95 uppercase">
              Remote Coordination
            </h3>
            <p className="text-xs text-white/50 mt-3 leading-relaxed">
              Secure emergency pathways immediately linking on-duty doctors with emergency responders.
            </p>
          </div>

          {/* Card 7 */}
          <div className="glass-panel hover:border-med-cyan/40 p-6 rounded-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="w-10 h-10 rounded-lg bg-med-cyan/10 border border-med-cyan/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Layers className="w-5 h-5 text-med-cyan" />
            </div>
            <h3 className="text-sm font-semibold tracking-wider font-mono text-white/95 uppercase">
              Central Dashboard
            </h3>
            <p className="text-xs text-white/50 mt-3 leading-relaxed">
              A comprehensive command deck tracking all facilities and resources across the health network.
            </p>
          </div>

          {/* Card 8 */}
          <div className="glass-panel hover:border-med-blue/40 p-6 rounded-xl transition-all duration-300 group hover:-translate-y-1">
            <div className="w-10 h-10 rounded-lg bg-med-blue/10 border border-med-blue/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-5 h-5 text-med-blue" />
            </div>
            <h3 className="text-sm font-semibold tracking-wider font-mono text-white/95 uppercase">
              HIPAA & SOC2
            </h3>
            <p className="text-xs text-white/50 mt-3 leading-relaxed">
              Enterprise-grade end-to-end security certification assuring total patient data privacy and audit trails.
            </p>
          </div>

        </div>

        {/* Dynamic medical device ecosystem visualization */}
        <div className="mt-32 border border-white/5 bg-[#050505] p-8 md:p-16 rounded-2xl relative overflow-hidden flex flex-col items-center text-center">
          <div className="absolute inset-0 bg-gradient-to-b from-med-blue/5 via-transparent to-transparent pointer-events-none" />
          
          <div className="inline-flex items-center gap-2 text-xs font-mono tracking-widest text-med-cyan mb-4 uppercase">
            <Radio className="w-4 h-4 text-med-cyan animate-pulse" />
            EMERGENCY DEPLOYMENT MATRIX
          </div>
          
          <h2 className="text-2xl md:text-4xl font-bold font-display text-white tracking-tight max-w-2xl leading-snug">
            Connected device network operating at sub-millisecond latency.
          </h2>
          
          <p className="text-xs md:text-sm text-white/40 mt-4 max-w-xl leading-relaxed">
            By establishing secure peer-to-peer radio meshes inside ICU wards, MediSync hardware guarantees telemetry coordination even during complete hospital local-area-network outages.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-3xl mt-12 text-xs font-mono text-white/60">
            <div className="p-4 bg-white/5 border border-white/5 rounded-lg">
              <div className="text-white font-bold mb-1">99.999%</div>
              <div>SYSTEM UPTIME</div>
            </div>
            <div className="p-4 bg-white/5 border border-white/5 rounded-lg">
              <div className="text-white font-bold mb-1">&lt; 1ms</div>
              <div>SYNC LATENCY</div>
            </div>
            <div className="p-4 bg-white/5 border border-white/5 rounded-lg">
              <div className="text-white font-bold mb-1">SOC 2 / HIPAA</div>
              <div>COMPLIANCE CERTIFIED</div>
            </div>
            <div className="p-4 bg-white/5 border border-white/5 rounded-lg">
              <div className="text-white font-bold mb-1">3.2M hrs</div>
              <div>CLINICAL ACTIVE DATA</div>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
}
