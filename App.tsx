
import React, { useState, useRef, useCallback } from 'react';
import { Sparkles, Camera, Zap, ShieldQuestion, Hand, Scissors, Circle, MousePointer2 } from 'lucide-react';
import MagicScene from './components/MagicScene';
import HandTracker from './components/HandTracker';
import { HandData } from './types';

const App: React.FC = () => {
  const [hands, setHands] = useState<HandData[]>([]);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 }, 
          frameRate: { ideal: 30 } 
        },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraActive(true);
        };
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      setError("Camera access is required for this experience.");
    }
  };

  const onHandsDetected = useCallback((detectedHands: HandData[]) => {
    setHands(detectedHands);
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      {/* 1. Camera Feed (Background) - 50% opacity */}
      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-cover video-mirror transition-opacity duration-700 ${cameraActive ? 'opacity-50' : 'opacity-0'}`}
        playsInline
        muted
      />

      {/* 2. Tracking Visualization Canvas (Middle) - 50% opacity */}
      <canvas
        ref={overlayCanvasRef}
        className="absolute inset-0 w-full h-full object-cover video-mirror pointer-events-none z-10 opacity-50"
      />

      {/* 3. Three.js Magic Scene (Top - Transparent) */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <MagicScene hands={hands} />
      </div>

      {/* Logic Engine */}
      {cameraActive && videoRef.current && (
        <HandTracker 
          videoSource={videoRef.current} 
          overlayCanvas={overlayCanvasRef.current}
          onHandsDetected={onHandsDetected} 
        />
      )}

      {/* UI Controls Overlay */}
      <div className="relative z-30 pointer-events-none flex flex-col items-center justify-between h-full w-full p-6">
        
        {/* Header */}
        <div className="flex flex-col items-center gap-1 mt-2">
          <div className="flex items-center gap-3 bg-black/60 backdrop-blur-md px-5 py-2 rounded-full border border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.2)]">
            <Sparkles className="text-yellow-400 size-5" />
            <h1 className="text-xl font-black tracking-tighter bg-gradient-to-r from-yellow-200 to-yellow-600 bg-clip-text text-transparent uppercase">
              Sorcerer's Mandalas
            </h1>
          </div>
        </div>

        {/* Gesture Legend (Floating Side Panel) */}
        {cameraActive && (
          <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 pointer-events-auto">
            <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex flex-col gap-4 shadow-xl">
              <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mb-1">Spell Book</h3>
              
              <div className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center border border-red-500/30 group-hover:bg-red-500/40 transition-colors">
                  <Circle className="size-4 text-red-400 fill-current" />
                </div>
                <div>
                  <p className="text-white text-xs font-bold">Fist</p>
                  <p className="text-red-400/80 text-[10px] uppercase font-mono">Firework Burst</p>
                </div>
              </div>

              <div className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center border border-yellow-500/30 group-hover:bg-yellow-500/40 transition-colors">
                  <Hand className="size-4 text-yellow-400" />
                </div>
                <div>
                  <p className="text-white text-xs font-bold">Palm</p>
                  <p className="text-yellow-400/80 text-[10px] uppercase font-mono">Waterfall Aura</p>
                </div>
              </div>

              <div className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center border border-blue-500/30 group-hover:bg-blue-500/40 transition-colors">
                  <MousePointer2 className="size-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-white text-xs font-bold">Point</p>
                  <p className="text-blue-400/80 text-[10px] uppercase font-mono">Lightning Bolt</p>
                </div>
              </div>

              <div className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center border border-purple-500/30 group-hover:bg-purple-500/40 transition-colors">
                  <Scissors className="size-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-white text-xs font-bold">Peace</p>
                  <p className="text-purple-400/80 text-[10px] uppercase font-mono">Arcane Shield</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Start Button Overlay */}
        {!cameraActive && !error && (
          <div className="pointer-events-auto bg-black/80 backdrop-blur-2xl border border-white/10 p-10 rounded-3xl flex flex-col items-center gap-6 max-w-sm text-center shadow-2xl">
            <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mb-2">
              <Camera size={32} className="text-yellow-500" />
            </div>
            <h2 className="text-2xl font-bold">Enter the Nexus</h2>
            <p className="text-white/70 text-sm">
              The ritual begins with a simple gesture.
            </p>
            <button
              onClick={startCamera}
              className="px-10 py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded-xl transition-all flex items-center gap-3 group transform active:scale-95 shadow-lg shadow-yellow-500/20 tracking-wider"
            >
              <Zap size={20} className="fill-current" />
              SUMMON POWER
            </button>
          </div>
        )}

        {/* Status Indicator */}
        {cameraActive && (
          <div className="flex gap-3 mb-4">
            <div className="bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-widest text-white/80">
              Arcane Lock: <span className={hands.length > 0 ? "text-green-400" : "text-white/30"}>{hands.length > 0 ? 'STABLE' : 'SEARCHING'}</span>
            </div>
            <div className="bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-widest text-white/80">
              Aether: <span className="text-yellow-400">OPTIMIZED</span>
            </div>
          </div>
        )}
      </div>

      {/* Instruction Prompt */}
      {cameraActive && hands.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-25">
          <div className="bg-yellow-500/10 backdrop-blur-sm px-6 py-3 rounded-full border border-yellow-500/30 animate-pulse">
            <p className="text-yellow-200 text-xs font-black uppercase tracking-[0.3em]">Present Your Palms</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
