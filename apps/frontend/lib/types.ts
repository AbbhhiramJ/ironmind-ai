export interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Recommendation {
  type: string;
  title: string;
  message: string;
}

export interface WeeklyVolumePoint {
  weekStart: string;
  volume: number;
}

export interface GlobalAnalytics {
  totalVolume: number;
  weeklyVolume: number;
  weeklyAggregation: WeeklyVolumePoint[];
  weeklySpikeDetected: boolean;
  weeklySpikePercentage: number;
  fatigueIndex: number;
  fatigueLevel: "Low" | "Moderate" | "High";
  rehabMode: boolean;
  recommendations: Recommendation[];
}

export interface InjuryItem {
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

export interface InjurySummary {
  rehabMode: boolean;
  activeCount: number;
  injuries: InjuryItem[];
}

export interface NutritionLog {
  id: string;
  log_date: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  updated_at: string;
}

export interface NutritionStatus {
  energyState: "Deficit" | "Maintenance" | "Surplus";
  calorieDelta: number;
  proteinAdequate: boolean;
  proteinTarget: number;
}

export interface NutritionOverview {
  latestLog: NutritionLog | null;
  latestStatus: NutritionStatus | null;
  averages: {
    calories: number;
    protein: number;
  };
  logs: NutritionLog[];
}

export interface ExerciseCatalogItem {
  name: string;
  primaryMuscle: string;
  secondaryMuscles: string[];
  sessionCount: number;
  bestOneRepMax: number;
  latestOneRepMax: number;
  isRestricted: boolean;
}

export interface RecentWorkout {
  id: string;
  exerciseName: string;
  sets: number;
  reps: number;
  weight: number;
  estimatedOneRepMax: number;
  volume: number;
  createdAt: string;
  primaryMuscle: string;
}

export interface PlannerBlock {
  title: string;
  description: string;
}

export interface PlannerResponse {
  nextAction: "Deload" | "Maintain" | "Progress";
  rehabMode: boolean;
  restrictedExercises: string[];
  recommendations: Recommendation[];
  blocks: PlannerBlock[];
}

export interface DashboardOverview {
  analytics: GlobalAnalytics;
  injuries: InjurySummary;
  nutrition: NutritionOverview;
  exercises: ExerciseCatalogItem[];
  recentWorkouts: RecentWorkout[];
  planner: PlannerResponse;
}

export interface ExerciseTrendPoint {
  date: string;
  estimatedOneRepMax: number;
  volume: number;
}

export interface ExerciseStats {
  primaryMuscle: string;
  secondaryMuscles: string[];
  weeklyVolume: number;
  monthlyVolume: number;
  lifetimeVolume: number;
  growthPercentage: number;
  frequency: number;
  bestOneRepMax: number;
  latestOneRepMax: number;
  intensityTrend: string;
  trendPoints: ExerciseTrendPoint[];
}

export interface ExerciseSession {
  id: string;
  sets: number;
  reps: number;
  weight: number;
  volume: number;
  estimatedOneRepMax: number;
  createdAt: string;
}

export interface ExerciseDetailResponse {
  exercise: string;
  stats: ExerciseStats;
  sessions: ExerciseSession[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface MuscleExerciseEntry {
  exerciseName: string;
  totalVolume: number;
  sessionCount: number;
  bestOneRepMax: number;
  latestSession: string | null;
}

export interface MuscleDetailResponse {
  muscle: string;
  isInjured: boolean;
  exercises: MuscleExerciseEntry[];
}

