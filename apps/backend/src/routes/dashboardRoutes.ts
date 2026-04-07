import { Router } from "express";
import { dashboardController } from "../controllers/dashboardController";
import { requireAuth } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth);
router.get("/overview", asyncHandler(dashboardController.getOverview));

export default router;

