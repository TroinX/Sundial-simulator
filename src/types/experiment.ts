export type ExperimentStage = 'order' | 'build' | 'shadow';

export type ComponentId = 'plate' | 'clay' | 'pencil' | 'torch';

export type StepId = 'step1' | 'step2' | 'step3' | 'step4';

export interface SentenceStep {
  id: StepId;
  correctOrder: 1 | 2 | 3 | 4;
  text: string;
  shortTitle: string;
  hint: string;
  scienceTip: string;
}

export type DayPeriod = 'morning' | 'noon' | 'afternoon' | 'north';

export interface ShadowMark {
  id: string;
  torchAzimuthDeg: number;
  hour: number | null;
  timeLabel: string;
  period: DayPeriod;
  shadowAzimuthDeg: number;
  lengthPx: number;
}

export interface ShadowGeometry {
  torchAzimuthDeg: number;
  distanceRatio: number; // 0 = Near, 1 = Far
  distanceCm: number;
  distanceLabel: 'Near' | 'Medium' | 'Far';
  isSolarArc: boolean;
  hour: number | null;
  timeLabel: string;
  period: DayPeriod;
  elevationDeg: number;
  shadowAzimuthDeg: number;
  lengthPx: number;
  shadowOpacity: number;
  beamOpacity: number;
  compassDirection: string;
  torchDirection: string;
  lengthCategory: 'Long' | 'Medium' | 'Short';
}
