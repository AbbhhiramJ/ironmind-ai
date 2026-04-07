import { AppError } from "../utils/AppError";
import { comparePassword, hashPassword } from "../utils/hash";
import { signToken } from "../utils/jwt";
import { userModel } from "../models/userModel";

export const authService = {
  async register(name: string, email: string, password: string) {
    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
      throw new AppError("An account with this email already exists.", 409);
    }

    const passwordHash = await hashPassword(password);
    const user = await userModel.createUser(name, email, passwordHash);

    return {
      token: signToken({ userId: user.id, email: user.email, name: user.name }),
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    };
  },

  async login(email: string, password: string) {
    const user = await userModel.findByEmail(email);
    if (!user) {
      throw new AppError("Invalid email or password.", 401);
    }

    const passwordMatches = await comparePassword(password, user.password_hash);
    if (!passwordMatches) {
      throw new AppError("Invalid email or password.", 401);
    }

    return {
      token: signToken({ userId: user.id, email: user.email, name: user.name }),
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    };
  },

  async getCurrentUser(userId: string) {
    const user = await userModel.findById(userId);
    if (!user) {
      throw new AppError("User not found.", 404);
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.created_at
    };
  }
};

