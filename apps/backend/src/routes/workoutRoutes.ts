import { Router } from "express";
import { workoutController } from "../controllers/workoutController";
import { requireAuth } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth);
router.post("/", asyncHandler(workoutController.createWorkout));
router.get("/exercises", asyncHandler(workoutController.listExercises));
router.get("/exercises/:name", asyncHandler(workoutController.getExerciseDetail));
router.get("/muscles/:name", asyncHandler(workoutController.getMuscleDetail));

export default router;

