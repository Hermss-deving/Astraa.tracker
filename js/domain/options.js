/** Lists used in forms. CUSTOMIZE: add, remove or rename any word. */
export const MUSCLES = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms', 'Core', 'Glutes', 'Quads', 'Hamstrings', 'Calves', 'Full body'];
export const JOINTS = ['Neck', 'Shoulder', 'Elbow', 'Wrist', 'Spine', 'Hip', 'Knee', 'Ankle'];
export const PATTERNS = ['Horizontal push', 'Vertical push', 'Horizontal pull', 'Vertical pull', 'Squat', 'Hinge', 'Lunge', 'Carry', 'Rotation', 'Core stability', 'Skill', 'Cardio'];
export const EQUIPMENT = ['Bodyweight', 'Barbell', 'Dumbbell', 'Kettlebell', 'Machine', 'Cable', 'Pull-up bar', 'Parallel bars', 'Rings', 'Bands', 'Bench', 'Other'];
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Elite'];
export const TRACKING = [['reps', 'Repetitions'], ['hold', 'Isometric (seconds)']];

export const SEXES = ['Female', 'Male'];
export const BUILDS = ['Thin', 'Medium', 'Broad'];
export const LENGTHS = ['Short', 'Average', 'Long'];
export const MUSCLE_MASS = ['Low', 'Moderate', 'High', 'Very high'];
export const SOMATOTYPES = ['Ectomorph', 'Mesomorph', 'Endomorph', 'Mixed'];
export const TEMPERAMENTS = ['Melancholic', 'Choleric', 'Sanguine', 'Phlegmatic'];
export const RECORD_UNITS = ['kg', 'reps', 'seconds'];

export const DEFAULT_PHASES = ['General preparation', 'Specific preparation', 'Accumulation', 'Intensification', 'Realization', 'Competition', 'Deload', 'Transition'];

/** Default durations; every cycle can be changed in the app. */
export const LEVELS_OF_CYCLE = {
  macro: { label: 'Macrocycle', unit: 'weeks', duration: 12, child: 'meso' },
  meso: { label: 'Mesocycle', unit: 'weeks', duration: 4, child: 'micro' },
  micro: { label: 'Microcycle', unit: 'days', duration: 7, child: null }
};
