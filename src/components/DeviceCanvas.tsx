"use client";

import React, { useEffect, useRef, useState } from "react";
import { MotionValue } from "framer-motion";

interface DeviceCanvasProps {
  scrollProgress: MotionValue<number>; // Motion value representing the scroll position
}

export default function DeviceCanvas({ scrollProgress }: DeviceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  
  // Keep track of loaded images in a ref to avoid React re-renders
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const stateRef = useRef({
    targetFrameIndex: 0,
    currentFrameIndex: 0,
    mouseX: 0,
    mouseY: 0,
    targetMouseX: 0,
    targetMouseY: 0,
    width: 0,
    height: 0,
  });

  const TOTAL_FRAMES = 300;

  // Preload images
  useEffect(() => {
    let loadedCount = 0;
    const loadedImages: HTMLImageElement[] = [];

    // Set canvas sizes
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        stateRef.current.width = rect.width;
        stateRef.current.height = rect.height;
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    const onImageLoad = () => {
      loadedCount++;
      const progress = Math.floor((loadedCount / TOTAL_FRAMES) * 100);
      setLoadProgress(progress);
      if (loadedCount === TOTAL_FRAMES) {
        setLoading(false);
        handleResize();
      }
    };

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      // Pad sequence with zeros: 001, 002... 300
      const frameNum = String(i).padStart(3, "0");
      img.src = `/images/device/ezgif-frame-${frameNum}.jpg`;
      img.onload = onImageLoad;
      img.onerror = onImageLoad; // Don't block loading on failure
      loadedImages.push(img);
    }
    
    imagesRef.current = loadedImages;

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Listen to mouse movement for interactive parallax tilt
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse positions to -1 to 1
      stateRef.current.targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      stateRef.current.targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Sync scroll progress to target frame index
  useEffect(() => {
    const unsubscribe = scrollProgress.on("change", (val) => {
      stateRef.current.targetFrameIndex = Math.floor(val * (TOTAL_FRAMES - 1));
    });
    return () => unsubscribe();
  }, [scrollProgress]);

  // Main animation loop: drawing the canvas and interpolating values
  useEffect(() => {
    let animationFrameId: number;
    
    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas || loading || imagesRef.current.length === 0) {
        animationFrameId = requestAnimationFrame(draw);
        return;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const state = stateRef.current;

      // Smoothly interpolate the mouse coordinates (lerp)
      state.mouseX += (state.targetMouseX - state.mouseX) * 0.08;
      state.mouseY += (state.targetMouseY - state.mouseY) * 0.08;

      // Calculate mouse frame offset (parallax rotation tilt)
      // Moving mouse horizontally scrubs up to +/- 15 frames for 3D parallax
      const mouseFrameOffset = Math.round(state.mouseX * 15);
      let frameIndex = state.targetFrameIndex + mouseFrameOffset;
      
      // Keep frame index within bounds
      if (frameIndex < 0) frameIndex = 0;
      if (frameIndex >= TOTAL_FRAMES) frameIndex = TOTAL_FRAMES - 1;

      // Smoothly interpolate the frame index for buttery transitions
      state.currentFrameIndex += (frameIndex - state.currentFrameIndex) * 0.12;
      const roundedFrameIndex = Math.round(state.currentFrameIndex);

      const activeImage = imagesRef.current[roundedFrameIndex];

      if (activeImage && activeImage.complete) {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Save context for responsive transformations (e.g. mouse parallax offset)
        ctx.save();
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

        // Add subtle canvas translations representing mouse responsive lighting/parallax
        const xOffset = state.mouseX * 25;
        const yOffset = state.mouseY * 15;

        // Draw image (contain fit with slight zoom)
        const imgWidth = activeImage.naturalWidth;
        const imgHeight = activeImage.naturalHeight;
        const aspect = imgWidth / imgHeight;

        // Target drawing box dimensions
        const maxDrawWidth = state.width * 0.85;
        const maxDrawHeight = state.height * 0.85;
        
        let drawWidth = maxDrawWidth;
        let drawHeight = drawWidth / aspect;

        if (drawHeight > maxDrawHeight) {
          drawHeight = maxDrawHeight;
          drawWidth = drawHeight * aspect;
        }

        const dx = (state.width - drawWidth) / 2 + xOffset;
        const dy = (state.height - drawHeight) / 2 + yOffset;

        // Draw soft ambient drop shadow behind the device
        ctx.shadowColor = "rgba(0, 80, 255, 0.25)";
        ctx.shadowBlur = 80;
        ctx.shadowOffsetX = -xOffset * 0.5;
        ctx.shadowOffsetY = 25 - yOffset * 0.5;

        ctx.drawImage(activeImage, dx, dy, drawWidth, drawHeight);
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [loading]);

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Loading cyberpunk screen */}
      {loading && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] font-mono">
          <div className="w-[300px] border border-white/10 p-6 rounded-lg glass-panel relative overflow-hidden">
            {/* Ambient loading light */}
            <div className="absolute -top-10 -left-10 w-32 h-32 bg-med-cyan/10 rounded-full blur-2xl animate-pulse"></div>
            
            <div className="flex justify-between items-center text-xs text-white/40 mb-3">
              <span>SYSTEM BOOTSTRAP</span>
              <span>MEDISYNC v1.4</span>
            </div>
            
            <h3 className="text-sm font-semibold tracking-wider text-white/90 mb-4 uppercase">
              Initializing ICU Intelligence Hub
            </h3>
            
            {/* Progress Bar */}
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mb-3">
              <div 
                className="h-full bg-gradient-to-r from-med-blue to-med-cyan transition-all duration-100 ease-out" 
                style={{ width: `${loadProgress}%` }}
              ></div>
            </div>
            
            <div className="flex justify-between items-center text-xs">
              <span className="text-med-cyan tracking-widest">{loadProgress}%</span>
              <span className="text-white/30 animate-pulse">PRELOADING 3D DATASETS...</span>
            </div>
          </div>
        </div>
      )}

      {/* Canvas */}
      <canvas 
        ref={canvasRef} 
        className="w-full h-full object-contain pointer-events-none z-10 transition-opacity duration-700"
        style={{ opacity: loading ? 0 : 1 }}
      />
      
      {/* Dynamic shadows & background glows */}
      <div className="absolute inset-0 ambient-glow-cyan pointer-events-none opacity-40 z-0 scale-75 animate-glow-pulse" />
      <div className="absolute inset-0 ambient-glow-blue pointer-events-none opacity-30 z-0 translate-y-10 scale-90" />
    </div>
  );
}
