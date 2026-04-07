import { Router } from "express";
import { analyticsController } from "../controllers/analyticsController";
import { requireAuth } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth);
router.get("/global", asyncHandler(analyticsController.getGlobalAnalytics));
router.get("/exercise/:name", asyncHandler(analyticsController.getExerciseAnalytics));

export default router;

