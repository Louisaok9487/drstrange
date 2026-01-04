
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GestureType } from '../types';

interface MandalaProps {
  position: [number, number, number];
  gesture: GestureType;
  handedness: 'Left' | 'Right';
}

const Mandala: React.FC<MandalaProps> = ({ position, gesture, handedness }) => {
  const groupRef = useRef<THREE.Group>(null);
  const particleRef = useRef<THREE.Points>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const colors = handedness === 'Left' ? 
    { primary: '#ffd700', secondary: '#ff4500' } : 
    { primary: '#00ffff', secondary: '#4400ff' };

  // Generate particles once
  const particleCount = 200;
  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      vel[i * 3] = (Math.random() - 0.5) * 0.2;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.2;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;

    // Follow hand
    groupRef.current.position.lerp(new THREE.Vector3(...position), 0.25);
    
    // Scale based on gesture activity
    const targetScale = gesture === 'NONE' ? 0.01 : 1.0;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.2);

    const time = state.clock.getElapsedTime();

    // Effect specific animations
    if (particleRef.current) {
      const attr = particleRef.current.geometry.attributes.position;
      
      switch (gesture) {
        case 'FIST': // Firework
          for (let i = 0; i < particleCount; i++) {
            attr.setXYZ(
              i,
              attr.getX(i) + velocities[i * 3] * 2,
              attr.getY(i) + velocities[i * 3 + 1] * 2,
              attr.getZ(i) + velocities[i * 3 + 2] * 2
            );
            // Reset if too far
            if (Math.abs(attr.getX(i)) > 2) attr.setXYZ(i, 0, 0, 0);
          }
          break;

        case 'PALM': // Waterfall
          for (let i = 0; i < particleCount; i++) {
            // Flow downwards
            attr.setXYZ(
              i,
              Math.sin(time * 5 + i) * 1.5,
              attr.getY(i) - 0.15,
              Math.cos(time * 5 + i) * 1.5
            );
            if (attr.getY(i) < -3) attr.setY(i, 2);
          }
          break;

        case 'POINT': // Lightning (jiggling points)
          for (let i = 0; i < particleCount; i++) {
            attr.setXYZ(
              i,
              (Math.random() - 0.5) * 0.5,
              (Math.random() - 0.5) * 4,
              (Math.random() - 0.5) * 0.5
            );
          }
          break;

        case 'PEACE': // Shield (Concentric)
          for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const r = 2 + Math.sin(time * 10) * 0.1;
            attr.setXYZ(
              i,
              Math.cos(angle + time * 2) * r,
              Math.sin(angle + time * 2) * r,
              0
            );
          }
          break;
      }
      attr.needsUpdate = true;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += 0.1;
      ringRef.current.visible = gesture !== 'FIST' && gesture !== 'POINT';
    }
  });

  return (
    <group ref={groupRef}>
      <points ref={particleRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial 
          size={0.12} 
          color={gesture === 'FIST' ? '#ff4500' : colors.primary} 
          transparent 
          opacity={0.8} 
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Main Core Light */}
      <mesh>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color={colors.primary} />
      </mesh>

      {/* Decorative Ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[1.5, 1.6, 6, 1]} />
        <meshBasicMaterial color={colors.secondary} side={THREE.DoubleSide} wireframe />
      </mesh>

      <pointLight intensity={2.5} color={colors.primary} distance={5} />
    </group>
  );
};

export default Mandala;
