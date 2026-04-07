import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { verifyToken } from "../utils/jwt";

export function requireAuth(request: Request, _response: Response, next: NextFunction) {
  const authHeader = request.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return next(new AppError("Authentication required.", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    request.user = verifyToken(token);
    return next();
  } catch {
    return next(new AppError("Invalid or expired token.", 401));
  }
}

