"use client";

import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Individual drifting node connection system
function ConnectionNetwork() {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  const nodeCount = 45;
  const maxDistance = 2.5;

  // Initialize node positions and velocities
  const [positions, velocities, initialPositions] = useMemo(() => {
    const pos = new Float32Array(nodeCount * 3);
    const vel = new Float32Array(nodeCount * 3);
    const initPos = [];

    for (let i = 0; i < nodeCount; i++) {
      // Position nodes in a 3D space
      const x = (Math.random() - 0.5) * 8;
      const y = (Math.random() - 0.5) * 6;
      const z = (Math.random() - 0.5) * 5;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      initPos.push({ x, y, z });

      // Velocities
      vel[i * 3] = (Math.random() - 0.5) * 0.005;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.005;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.005;
    }

    return [pos, vel, initPos];
  }, []);

  useFrame((state) => {
    const points = pointsRef.current;
    const lines = linesRef.current;
    if (!points || !lines) return;

    const positionsArray = points.geometry.attributes.position.array as Float32Array;
    const time = state.clock.getElapsedTime();

    // 1. Update node positions (drift + boundary check)
    for (let i = 0; i < nodeCount; i++) {
      const idx = i * 3;
      
      // Add subtle noise-like movement
      positionsArray[idx] += velocities[idx] + Math.sin(time + idx) * 0.001;
      positionsArray[idx + 1] += velocities[idx + 1] + Math.cos(time + idx * 1.5) * 0.001;
      positionsArray[idx + 2] += velocities[idx + 2];

      // Bounce/teleport boundaries
      if (Math.abs(positionsArray[idx]) > 5) velocities[idx] *= -1;
      if (Math.abs(positionsArray[idx + 1]) > 4) velocities[idx + 1] *= -1;
      if (Math.abs(positionsArray[idx + 2]) > 3) velocities[idx + 2] *= -1;
    }
    points.geometry.attributes.position.needsUpdate = true;

    // 2. Compute connection lines based on node proximity
    const linePositions: number[] = [];
    const lineColors: number[] = [];

    for (let i = 0; i < nodeCount; i++) {
      const iIdx = i * 3;
      const x1 = positionsArray[iIdx];
      const y1 = positionsArray[iIdx + 1];
      const z1 = positionsArray[iIdx + 2];

      for (let j = i + 1; j < nodeCount; j++) {
        const jIdx = j * 3;
        const x2 = positionsArray[jIdx];
        const y2 = positionsArray[jIdx + 1];
        const z2 = positionsArray[jIdx + 2];

        // Check distance
        const dx = x1 - x2;
        const dy = y1 - y2;
        const dz = z1 - z2;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < maxDistance) {
          // Line vertices
          linePositions.push(x1, y1, z1);
          linePositions.push(x2, y2, z2);

          // Line opacity/color based on distance
          const alpha = 1.0 - dist / maxDistance;
          // Accent cyan (#00D6FF) and Accent green (#00FFA3) blend
          const isGreenLink = (i + j) % 3 === 0;
          if (isGreenLink) {
            lineColors.push(0.0, 1.0, 0.64, alpha * 0.25);
            lineColors.push(0.0, 1.0, 0.64, alpha * 0.25);
          } else {
            lineColors.push(0.0, 0.84, 1.0, alpha * 0.3);
            lineColors.push(0.0, 0.84, 1.0, alpha * 0.3);
          }
        }
      }
    }

    lines.geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(linePositions, 3)
    );
    lines.geometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(lineColors, 4)
    );
    lines.geometry.attributes.position.needsUpdate = true;
    
    // Slow rotational drift of the entire network
    points.rotation.y = time * 0.02;
    lines.rotation.y = time * 0.02;
  });

  return (
    <group>
      {/* Drifting Nodes */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#00FFA3"
          size={0.08}
          transparent
          opacity={0.7}
          sizeAttenuation
        />
      </points>

      {/* Interconnecting Telemetry Paths */}
      <lineSegments ref={linesRef}>
        <bufferGeometry />
        <lineBasicMaterial
          transparent
          vertexColors
          blending={THREE.AdditiveBlending}
          linewidth={1}
        />
      </lineSegments>
    </group>
  );
}

export default function MedicalGridOverlay() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 60 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={0.6} color="#0050FF" />
        <pointLight position={[-10, -10, -10]} intensity={0.4} color="#00D6FF" />
        <ConnectionNetwork />
      </Canvas>
    </div>
  );
}
