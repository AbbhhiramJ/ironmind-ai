import { pool } from "../db/pool";
import type { UserRecord } from "../types";

export const userModel = {
  async createUser(name: string, email: string, passwordHash: string) {
    const { rows } = await pool.query<UserRecord>(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING *;`,
      [name, email.toLowerCase(), passwordHash]
    );

    return rows[0];
  },

  async findByEmail(email: string) {
    const { rows } = await pool.query<UserRecord>(`SELECT * FROM users WHERE email = $1 LIMIT 1;`, [
      email.toLowerCase()
    ]);
    return rows[0] ?? null;
  },

  async findById(id: string) {
    const { rows } = await pool.query<UserRecord>(`SELECT * FROM users WHERE id = $1 LIMIT 1;`, [id]);
    return rows[0] ?? null;
  }
};

