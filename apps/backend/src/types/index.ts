export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface WorkoutRecord {
  id: string;
  exercise_name: string;
  primary_muscle: string;
  secondary_muscles: string[];
  sets: number;
  reps: number;
  weight: number;
  estimated_1rm: number;
  volume: number;
  created_at: string;
}

export interface InjuryRecord {
  id: string;
  body_part: string;
  injury_name: string;
  severity: "Mild" | "Moderate" | "Severe";
  notes: string;
  status: "Active" | "Recovered";
  affected_muscles: string[];
  created_at: string;
  recovered_at: string | null;
}

