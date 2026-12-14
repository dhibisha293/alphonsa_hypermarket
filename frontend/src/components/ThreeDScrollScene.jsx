import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';

function ScrollBox() {
  const meshRef = useRef(null);

  useFrame(() => {
    if (!meshRef.current) return;
    const scrollRatio = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
    meshRef.current.rotation.y = scrollRatio * Math.PI * 3;
    meshRef.current.rotation.x = Math.sin(scrollRatio * Math.PI) * 0.4;
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.5}>
      <group ref={meshRef}>
        <RoundedBox args={[2.1, 2.1, 2.1]} radius={0.22} smoothness={4}>
          <meshStandardMaterial color="#0c831f" roughness={0.25} metalness={0.15} />
        </RoundedBox>
        <RoundedBox args={[2.22, 0.32, 2.22]} radius={0.06} smoothness={2}>
          <meshStandardMaterial color="#f8cb46" roughness={0.3} metalness={0.35} />
        </RoundedBox>
        <RoundedBox args={[0.32, 2.22, 2.22]} radius={0.06} smoothness={2}>
          <meshStandardMaterial color="#f8cb46" roughness={0.3} metalness={0.35} />
        </RoundedBox>
      </group>
    </Float>
  );
}

export default function ThreeDScrollScene() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 text-white shadow-lg overflow-hidden">
        <div className="space-y-2 max-w-lg text-center md:text-left">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-extrabold uppercase tracking-wider">
            Interactive 3D Showcase
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-heading">
            Scroll to Rotate Our Signature Gift Box
          </h2>
          <p className="text-sm text-emerald-100/80">
            Fresh groceries, bakery treats, and customized gift hampers delivered in 45 minutes across Kattathurai.
          </p>
        </div>
        <div className="w-full md:w-72 h-56 shrink-0">
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 5, 5]} intensity={1.4} />
            <ScrollBox />
          </Canvas>
        </div>
      </div>
    </section>
  );
}
