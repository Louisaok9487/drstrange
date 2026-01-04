
import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { PerspectiveCamera } from '@react-three/drei';
import Mandala from './Mandala';
import { HandData } from '../types';

interface MagicSceneProps {
  hands: HandData[];
}

const MagicScene: React.FC<MagicSceneProps> = ({ hands }) => {
  return (
    <div className="w-full h-full">
      <Canvas 
        gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }} 
        dpr={1} 
        flat 
      >
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
        
        <ambientLight intensity={0.8} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color="#ffd700" />

        {hands.map((hand) => (
          <Mandala 
            key={`${hand.handedness}-${hand.id}`}
            position={[
              (0.5 - hand.position.x) * 14, 
              (0.5 - hand.position.y) * 10, 
              0
            ]}
            gesture={hand.gesture}
            handedness={hand.handedness}
          />
        ))}

        <EffectComposer enableNormalPass={false} multisampling={0}>
          <Bloom 
            luminanceThreshold={0.5} 
            intensity={1.2} 
            radius={0.3} 
            mipmapBlur
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default MagicScene;
