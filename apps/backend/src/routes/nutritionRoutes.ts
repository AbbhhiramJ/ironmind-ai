import { Router } from "express";
import { nutritionController } from "../controllers/nutritionController";
import { requireAuth } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(nutritionController.getOverview));
router.post("/", asyncHandler(nutritionController.upsertLog));

export default router;

