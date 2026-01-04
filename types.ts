
export type GestureType = 'FIST' | 'PALM' | 'POINT' | 'PEACE' | 'NONE';

export interface HandData {
  id: number;
  position: { x: number; y: number; z: number };
  isOpen: boolean;
  gesture: GestureType;
  score: number;
  handedness: 'Left' | 'Right';
}

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}
