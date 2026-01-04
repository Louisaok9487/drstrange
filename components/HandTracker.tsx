
import React, { useEffect, useRef } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandData, HandLandmark, GestureType } from '../types';

interface HandTrackerProps {
  videoSource: HTMLVideoElement;
  overlayCanvas: HTMLCanvasElement | null;
  onHandsDetected: (hands: HandData[]) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ videoSource, overlayCanvas, onHandsDetected }) => {
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    const initTracker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm"
      );
      
      const landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.4,
        minHandPresenceConfidence: 0.4,
        minTrackingConfidence: 0.4
      });
      
      landmarkerRef.current = landmarker;
    };

    initTracker();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (landmarkerRef.current) landmarkerRef.current.close();
    };
  }, []);

  const detectGesture = (landmarks: HandLandmark[]): GestureType => {
    const wrist = landmarks[0];
    const fingers = [
      { tip: 8, base: 5 },  // Index
      { tip: 12, base: 9 }, // Middle
      { tip: 16, base: 13 }, // Ring
      { tip: 20, base: 17 }  // Pinky
    ];

    const isExtended = fingers.map(f => {
      const dTipSq = Math.pow(landmarks[f.tip].x - wrist.x, 2) + Math.pow(landmarks[f.tip].y - wrist.y, 2);
      const dBaseSq = Math.pow(landmarks[f.base].x - wrist.x, 2) + Math.pow(landmarks[f.base].y - wrist.y, 2);
      return dTipSq > dBaseSq * 1.35;
    });

    const openCount = isExtended.filter(v => v).length;

    if (openCount >= 4) return 'PALM';
    if (openCount === 0) return 'FIST';
    if (openCount === 1 && isExtended[0]) return 'POINT';
    if (openCount === 2 && isExtended[0] && isExtended[1]) return 'PEACE';
    
    return 'NONE';
  };

  useEffect(() => {
    if (overlayCanvas && !ctxRef.current) {
      ctxRef.current = overlayCanvas.getContext('2d', { alpha: true });
    }

    const detect = () => {
      if (landmarkerRef.current && videoSource.readyState >= 2) {
        if (overlayCanvas && (overlayCanvas.width !== videoSource.videoWidth || overlayCanvas.height !== videoSource.videoHeight)) {
          overlayCanvas.width = videoSource.videoWidth;
          overlayCanvas.height = videoSource.videoHeight;
        }

        const results = landmarkerRef.current.detectForVideo(videoSource, performance.now());
        
        if (ctxRef.current && overlayCanvas) {
          ctxRef.current.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
          results.landmarks.forEach((landmarks) => {
            ctxRef.current!.fillStyle = "rgba(251, 191, 36, 0.8)";
            for(let i=0; i<landmarks.length; i++) {
              const p = landmarks[i];
              ctxRef.current!.fillRect(p.x * overlayCanvas.width - 1, p.y * overlayCanvas.height - 1, 2, 2);
            }
          });
        }

        const mappedHands: HandData[] = results.landmarks.map((landmarks, index) => {
          const handedness = results.handednesses[index][0].categoryName as 'Left' | 'Right';
          const gesture = detectGesture(landmarks);
          
          return {
            id: index,
            position: { x: landmarks[9].x, y: landmarks[9].y, z: landmarks[9].z },
            isOpen: gesture === 'PALM',
            gesture: gesture,
            score: results.handednesses[index][0].score,
            handedness: handedness
          };
        });

        onHandsDetected(mappedHands);
      }
      requestRef.current = requestAnimationFrame(detect);
    };

    requestRef.current = requestAnimationFrame(detect);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [videoSource, overlayCanvas, onHandsDetected]);

  return null;
};

export default HandTracker;
