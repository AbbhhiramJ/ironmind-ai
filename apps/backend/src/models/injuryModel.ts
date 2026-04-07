import { pool } from "../db/pool";
import type { InjuryRecord } from "../types";

interface CreateInjuryInput {
  userId: string;
  bodyPart: string;
  injuryName: string;
  severity: "Mild" | "Moderate" | "Severe";
  notes: string;
  affectedMuscles: string[];
}

export const injuryModel = {
  async createInjury(input: CreateInjuryInput) {
    const { rows } = await pool.query<InjuryRecord>(
      `INSERT INTO injuries (user_id, body_part, injury_name, severity, notes, affected_muscles)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *;`,
      [input.userId, input.bodyPart, input.injuryName, input.severity, input.notes, input.affectedMuscles]
    );

    return rows[0];
  },

  async listInjuries(userId: string) {
    const { rows } = await pool.query<InjuryRecord>(
      `SELECT *
       FROM injuries
       WHERE user_id = $1
       ORDER BY
         CASE status WHEN 'Active' THEN 0 ELSE 1 END,
         created_at DESC;`,
      [userId]
    );

    return rows;
  },

  async listActiveInjuries(userId: string) {
    const { rows } = await pool.query<InjuryRecord>(
      `SELECT *
       FROM injuries
       WHERE user_id = $1
         AND status = 'Active'
       ORDER BY severity DESC, created_at DESC;`,
      [userId]
    );

    return rows;
  },

  async recoverInjury(userId: string, injuryId: string) {
    const { rows } = await pool.query<InjuryRecord>(
      `UPDATE injuries
       SET status = 'Recovered',
           recovered_at = NOW()
       WHERE id = $1
         AND user_id = $2
       RETURNING *;`,
      [injuryId, userId]
    );

    return rows[0] ?? null;
  },

  async getAffectedMuscles(userId: string) {
    const { rows } = await pool.query<{ muscle: string }>(
      `SELECT DISTINCT UNNEST(affected_muscles) AS muscle
       FROM injuries
       WHERE user_id = $1
         AND status = 'Active';`,
      [userId]
    );

    return rows.map((row) => row.muscle);
  },

  async getBodyPartRule(bodyPart: string) {
    const normalized = bodyPart.trim().toLowerCase().replace(/\s+/g, "_");
    const { rows } = await pool.query<{ affected_muscles: string[] }>(
      `SELECT affected_muscles
       FROM injury_rules
       WHERE body_part = $1
       LIMIT 1;`,
      [normalized]
    );

    return rows[0]?.affected_muscles ?? [];
  }
};

