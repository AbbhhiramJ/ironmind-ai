import { Router } from "express";
import { plannerController } from "../controllers/plannerController";
import { requireAuth } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(plannerController.getPlanner));

export default router;

