export const EXERCISE_MAPPINGS = [
  { exerciseName: "Bench Press", primaryMuscle: "Chest", secondaryMuscles: ["Front Delts", "Triceps"] },
  { exerciseName: "Incline Dumbbell Press", primaryMuscle: "Upper Chest", secondaryMuscles: ["Front Delts", "Triceps"] },
  { exerciseName: "Overhead Press", primaryMuscle: "Shoulders", secondaryMuscles: ["Triceps", "Upper Chest"] },
  { exerciseName: "Lateral Raise", primaryMuscle: "Side Delts", secondaryMuscles: ["Traps"] },
  { exerciseName: "Barbell Row", primaryMuscle: "Upper Back", secondaryMuscles: ["Lats", "Biceps"] },
  { exerciseName: "Pull Up", primaryMuscle: "Lats", secondaryMuscles: ["Biceps", "Upper Back"] },
  { exerciseName: "Lat Pulldown", primaryMuscle: "Lats", secondaryMuscles: ["Biceps", "Upper Back"] },
  { exerciseName: "Bicep Curl", primaryMuscle: "Biceps", secondaryMuscles: ["Forearms"] },
  { exerciseName: "Tricep Pushdown", primaryMuscle: "Triceps", secondaryMuscles: ["Front Delts"] },
  { exerciseName: "Back Squat", primaryMuscle: "Quads", secondaryMuscles: ["Glutes", "Hamstrings", "Core"] },
  { exerciseName: "Front Squat", primaryMuscle: "Quads", secondaryMuscles: ["Core", "Glutes"] },
  { exerciseName: "Romanian Deadlift", primaryMuscle: "Hamstrings", secondaryMuscles: ["Glutes", "Lower Back"] },
  { exerciseName: "Deadlift", primaryMuscle: "Posterior Chain", secondaryMuscles: ["Glutes", "Hamstrings", "Lower Back"] },
  { exerciseName: "Leg Press", primaryMuscle: "Quads", secondaryMuscles: ["Glutes", "Hamstrings"] },
  { exerciseName: "Hip Thrust", primaryMuscle: "Glutes", secondaryMuscles: ["Hamstrings", "Core"] },
  { exerciseName: "Calf Raise", primaryMuscle: "Calves", secondaryMuscles: [] }
] as const;

export const INJURY_MUSCLE_RULES: Record<string, string[]> = {
  shoulder: ["Shoulders", "Front Delts", "Side Delts", "Upper Chest", "Triceps"],
  elbow: ["Biceps", "Triceps", "Forearms"],
  wrist: ["Forearms", "Biceps"],
  chest: ["Chest", "Upper Chest", "Front Delts"],
  lower_back: ["Lower Back", "Posterior Chain", "Hamstrings", "Glutes", "Core"],
  back: ["Upper Back", "Lats", "Lower Back", "Posterior Chain"],
  knee: ["Quads", "Hamstrings", "Glutes", "Calves"],
  hip: ["Glutes", "Hamstrings", "Quads", "Core"],
  ankle: ["Calves", "Quads", "Hamstrings"],
  neck: ["Upper Back", "Traps", "Shoulders"]
};

export const PAGINATION_DEFAULT_LIMIT = 10;
export const PAGINATION_MAX_LIMIT = 50;

