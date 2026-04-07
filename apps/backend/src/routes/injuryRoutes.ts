import { Router } from "express";
import { injuryController } from "../controllers/injuryController";
import { requireAuth } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(injuryController.listInjuries));
router.post("/", asyncHandler(injuryController.createInjury));
router.patch("/:id/recover", asyncHandler(injuryController.recover));

export default router;

