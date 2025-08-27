import { requiresAuth, requiresRoles } from "@config/linked/utils";
import { Router } from "express";
import { getPresenceAwaySettingsController, updatePresenceAwaySettingsController } from "../controllers";

const router = Router();

router.use(requiresAuth);

// GET /presenceAwaySettings - Get current settings
router.get("/", requiresRoles([]), getPresenceAwaySettingsController);

// POST /presenceAwaySettings - Create or update settings
router.post("/", requiresRoles([]), updatePresenceAwaySettingsController);

export default router;
