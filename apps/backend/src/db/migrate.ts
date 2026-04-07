import { EXERCISE_MAPPINGS } from "../config/constants";
import { pool } from "./pool";

const statements = [
  `CREATE EXTENSION IF NOT EXISTS "pgcrypto";`,
  `CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(120) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );`,
  `CREATE TABLE IF NOT EXISTS exercise_mappings (
      exercise_name TEXT PRIMARY KEY,
      primary_muscle TEXT NOT NULL,
      secondary_muscles TEXT[] NOT NULL DEFAULT '{}',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );`,
  `CREATE TABLE IF NOT EXISTS injury_rules (
      body_part TEXT PRIMARY KEY,
      affected_muscles TEXT[] NOT NULL DEFAULT '{}'
    );`,
  `CREATE TABLE IF NOT EXISTS workouts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      exercise_name TEXT NOT NULL,
      primary_muscle TEXT NOT NULL,
      secondary_muscles TEXT[] NOT NULL DEFAULT '{}',
      sets INTEGER NOT NULL CHECK (sets > 0),
      reps INTEGER NOT NULL CHECK (reps > 0),
      weight NUMERIC(10, 2) NOT NULL CHECK (weight >= 0),
      estimated_1rm NUMERIC(10, 2) NOT NULL CHECK (estimated_1rm >= 0),
      volume NUMERIC(12, 2) NOT NULL CHECK (volume >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );`,
  `CREATE TABLE IF NOT EXISTS injuries (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body_part TEXT NOT NULL,
      injury_name TEXT NOT NULL,
      severity TEXT NOT NULL CHECK (severity IN ('Mild', 'Moderate', 'Severe')),
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Recovered')),
      affected_muscles TEXT[] NOT NULL DEFAULT '{}',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      recovered_at TIMESTAMPTZ
    );`,
  `CREATE TABLE IF NOT EXISTS nutrition_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      log_date DATE NOT NULL,
      calories INTEGER NOT NULL CHECK (calories >= 0),
      protein INTEGER NOT NULL CHECK (protein >= 0),
      carbs INTEGER NOT NULL CHECK (carbs >= 0),
      fats INTEGER NOT NULL CHECK (fats >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, log_date)
    );`,
  `CREATE INDEX IF NOT EXISTS idx_workouts_user_created_at ON workouts(user_id, created_at DESC);`,
  `CREATE INDEX IF NOT EXISTS idx_workouts_user_exercise_created_at ON workouts(user_id, exercise_name, created_at DESC);`,
  `CREATE INDEX IF NOT EXISTS idx_injuries_user_status ON injuries(user_id, status);`,
  `CREATE INDEX IF NOT EXISTS idx_nutrition_logs_user_date ON nutrition_logs(user_id, log_date DESC);`
];

const injuryRules = [
  { bodyPart: "shoulder", affectedMuscles: ["Shoulders", "Front Delts", "Side Delts", "Upper Chest", "Triceps"] },
  { bodyPart: "elbow", affectedMuscles: ["Biceps", "Triceps", "Forearms"] },
  { bodyPart: "wrist", affectedMuscles: ["Forearms", "Biceps"] },
  { bodyPart: "chest", affectedMuscles: ["Chest", "Upper Chest", "Front Delts"] },
  { bodyPart: "lower_back", affectedMuscles: ["Lower Back", "Posterior Chain", "Hamstrings", "Glutes", "Core"] },
  { bodyPart: "back", affectedMuscles: ["Upper Back", "Lats", "Lower Back", "Posterior Chain"] },
  { bodyPart: "knee", affectedMuscles: ["Quads", "Hamstrings", "Glutes", "Calves"] },
  { bodyPart: "hip", affectedMuscles: ["Glutes", "Hamstrings", "Quads", "Core"] },
  { bodyPart: "ankle", affectedMuscles: ["Calves", "Quads", "Hamstrings"] },
  { bodyPart: "neck", affectedMuscles: ["Upper Back", "Traps", "Shoulders"] }
];

async function migrate() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const statement of statements) {
      await client.query(statement);
    }

    for (const mapping of EXERCISE_MAPPINGS) {
      await client.query(
        `INSERT INTO exercise_mappings (exercise_name, primary_muscle, secondary_muscles)
         VALUES ($1, $2, $3)
         ON CONFLICT (exercise_name) DO UPDATE
         SET primary_muscle = EXCLUDED.primary_muscle,
             secondary_muscles = EXCLUDED.secondary_muscles;`,
        [mapping.exerciseName, mapping.primaryMuscle, mapping.secondaryMuscles]
      );
    }

    for (const rule of injuryRules) {
      await client.query(
        `INSERT INTO injury_rules (body_part, affected_muscles)
         VALUES ($1, $2)
         ON CONFLICT (body_part) DO UPDATE
         SET affected_muscles = EXCLUDED.affected_muscles;`,
        [rule.bodyPart, rule.affectedMuscles]
      );
    }

    await client.query("COMMIT");
    console.log("Migration completed successfully.");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();

