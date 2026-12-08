import { ComponentId, DayPeriod, SentenceStep, ShadowGeometry } from '../types/experiment';

export const CORRECT_SENTENCE_STEPS: SentenceStep[] = [
  {
    id: 'step1',
    correctOrder: 1,
    text: 'Put clay on the plate.',
    shortTitle: 'Clay on plate',
    hint: 'Start with a sturdy base! Where does the soft clay go first?',
    scienceTip: 'The clay acts as a heavy anchor so your sundial pointer will not fall over.',
  },
  {
    id: 'step2',
    correctOrder: 2,
    text: 'Push the pencil into the clay.',
    shortTitle: 'Pencil in clay',
    hint: 'Once the clay is on the plate, what stands upright inside the clay?',
    scienceTip: 'Scientists call this upright pointer a gnomon. It blocks sunlight to cast a shadow.',
  },
  {
    id: 'step3',
    correctOrder: 3,
    text: 'Leave the sundial in a sunny place.',
    shortTitle: 'Place in sunny spot',
    hint: 'Your sundial is built! Before tracking shadows, where does it need to sit?',
    scienceTip: 'Keeping the plate in one steady spot lets you compare how shadows move over the day.',
  },
  {
    id: 'step4',
    correctOrder: 4,
    text: 'Mark the shadow in the morning and in the afternoon.',
    shortTitle: 'Mark AM & PM shadows',
    hint: 'This is the final step—testing the sundial and recording what changes!',
    scienceTip: 'As the sun moves from East to West, the shadow swings across the plate in the opposite direction.',
  },
];

// Deterministic non-solved shuffle so kids always get a fun puzzle
export const INITIAL_SHUFFLED_IDS: SentenceStep['id'][] = ['step3', 'step1', 'step4', 'step2'];

export interface MaterialItem {
  id: ComponentId;
  name: string;
  role: string;
}

export const EXPERIMENT_MATERIALS: MaterialItem[] = [
  {
    id: 'plate',
    name: 'Paper Plate',
    role: 'Clock face for marking shadows',
  },
  {
    id: 'clay',
    name: 'Modeling Clay',
    role: 'Holds the pencil upright',
  },
  {
    id: 'pencil',
    name: 'Pencil',
    role: 'Pointer that casts a shadow',
  },
  {
    id: 'torch',
    name: 'Torch',
    role: 'Simulates the moving sun',
  },
];

export function formatHour(hour: number): string {
  const clamped = Math.max(6, Math.min(18, hour));
  const totalMinutes = Math.round(clamped * 60);
  const h24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const minStr = mins.toString().padStart(2, '0');
  return `${h12}:${minStr} ${suffix}`;
}

export function getDayPeriod(hour: number): DayPeriod {
  if (hour < 11.5) return 'morning';
  if (hour <= 12.5) return 'noon';
  return 'afternoon';
}

export function getCompassLabel(azimuthDeg: number): string {
  const normalized = ((azimuthDeg % 360) + 360) % 360;
  if (normalized >= 337.5 || normalized < 22.5) return 'North (N)';
  if (normalized >= 22.5 && normalized < 67.5) return 'North-East (NE)';
  if (normalized >= 67.5 && normalized < 112.5) return 'East (E)';
  if (normalized >= 112.5 && normalized < 157.5) return 'South-East (SE)';
  if (normalized >= 157.5 && normalized < 202.5) return 'South (S)';
  if (normalized >= 202.5 && normalized < 247.5) return 'South-West (SW)';
  if (normalized >= 247.5 && normalized < 292.5) return 'West (W)';
  return 'North-West (NW)';
}

export function hourToTorchAzimuth(hour: number): number {
  const clamped = Math.max(6, Math.min(18, hour));
  return 90 + ((clamped - 6) / 12) * 180;
}

/**
 * Computes full 360° flashlight position + near/far distance effects on the paper plate.
 * Angle convention:
 * - 0° = North (Up)
 * - 90° = East (Right)
 * - 180° = South (Down)
 * - 270° = West (Left)
 * Distance ratio:
 * - 0 = Near (closer to pencil -> longer, darker, sharper shadow + brighter beam)
 * - 1 = Far (farther from pencil -> shorter, softer shadow + wider dimmer beam)
 */
export function calculateTorchGeometry(
  torchAzimuthDeg: number,
  distanceRatio: number
): ShadowGeometry {
  const az = ((torchAzimuthDeg % 360) + 360) % 360;
  const clampedDist = Math.max(0, Math.min(1, distanceRatio));
  const shadowAzimuthDeg = (az + 180) % 360;

  const isSolarArc = az >= 90 && az <= 270;
  let hour: number | null = null;
  let timeLabel: string;
  let period: DayPeriod;
  let elevationDeg: number;

  if (isSolarArc) {
    const rawHour = 6 + ((az - 90) / 180) * 12;
    hour = Math.max(6, Math.min(18, rawHour));
    timeLabel = formatHour(hour);
    period = getDayPeriod(hour);
    const t = (az - 90) / 180; // 0..1
    elevationDeg = 20 + 50 * Math.pow(Math.sin(t * Math.PI), 2);
  } else {
    period = 'north';
    timeLabel = `${Math.round(az)}° (${getCompassLabel(az).split(' ')[0]})`;
    elevationDeg = 20 + 14 * Math.cos((az * Math.PI) / 180);
  }

  // Base shadow length from elevation angle
  const elevRad = (elevationDeg * Math.PI) / 180;
  const rawCot = 1 / Math.tan(elevRad); // ~2.75 at 20°, ~0.36 at 70°
  const normalizedAngleLen = Math.min(1, Math.max(0, (rawCot - 0.36) / (2.75 - 0.36)));
  const baseLengthPx = 46 + normalizedAngleLen * 58; // 46px to 104px

  // Near vs Far distance modifier: closer light casts longer/darker shadow; farther casts shorter/softer shadow
  const distanceMultiplier = 1.24 - 0.50 * clampedDist;
  const lengthPx = Math.round(Math.max(32, Math.min(126, baseLengthPx * distanceMultiplier)));

  const shadowOpacity = Number((0.56 - 0.28 * clampedDist).toFixed(2));
  const beamOpacity = Number((0.36 - 0.20 * clampedDist).toFixed(2));

  const distanceLabel: ShadowGeometry['distanceLabel'] =
    clampedDist < 0.33 ? 'Near' : clampedDist <= 0.67 ? 'Medium' : 'Far';
  const distanceCm = Math.round(10 + clampedDist * 30);

  const lengthCategory: ShadowGeometry['lengthCategory'] =
    lengthPx >= 92 ? 'Long' : lengthPx >= 60 ? 'Medium' : 'Short';

  return {
    torchAzimuthDeg: Math.round(az),
    distanceRatio: clampedDist,
    distanceCm,
    distanceLabel,
    isSolarArc,
    hour,
    timeLabel,
    period,
    elevationDeg: Math.round(elevationDeg),
    shadowAzimuthDeg,
    lengthPx,
    shadowOpacity,
    beamOpacity,
    compassDirection: getCompassLabel(shadowAzimuthDeg),
    torchDirection: getCompassLabel(az),
    lengthCategory,
  };
}
