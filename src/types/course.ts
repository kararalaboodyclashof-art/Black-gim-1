export interface AthleteProfile {
  name: string;
  phone: string;
  goal: string;
  age: string;
  weight: string;
  height: string;
  months: string;
  experience: string;
  mobility: string;
  equipment: string;
  injuries: string;
  sleep: string;
  work: string;
  smoking: string;
  diet: string;
  supplements: string;
  steroids: string;
}

export interface ExerciseRow {
  id: string;
  name: string;
  setsReps: string;
  note: string;
}

export interface DayPlan {
  focus: string;
  exercises: ExerciseRow[];
}

export interface CompactExercise {
  n: string;
  s: string;
  m?: string;
}

export interface CompactDay {
  t?: string;
  f: string;
  e: CompactExercise[];
}

export interface CompactPlayerInfo {
  n: string;
  g: string;
  a?: string;
  w?: string;
  h?: string;
  mo?: string;
  ex?: string;
  mb?: string;
  eq?: string;
  in?: string;
}

export interface CoursePayload {
  v: number;
  p: CompactPlayerInfo;
  dt?: string;
  d: CompactDay[];
}

export interface SmartAlert {
  id: string;
  text: string;
  danger: boolean;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  daysCount: number;
  days: Array<{
    focus: string;
    exercises: Array<{ name: string; setsReps: string; note: string }>;
  }>;
}
