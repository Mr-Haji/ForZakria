import { requiresAuth, requiresRoles } from "@config/linked/utils";
import { Router } from "express";
import { parseQueryParams } from "../../../../config/linked/query";
import { getDelivererCountsController, getFollowupAssignedController, getFollowupUsersController, getRatingController, getStatusCountsController, getSupportCategoryController, getThumbsController, getWarehouseCountsController } from "../controllers";

// base => /meta
const router = Router();
router.use(requiresAuth);

router.get("/:model/status", parseQueryParams, getStatusCountsController);
router.get("/:model/deliverer", requiresRoles(["deliverer", "warehouse"], true), parseQueryParams, getDelivererCountsController);
router.get("/:model/warehouse", requiresRoles(["followup"], true), parseQueryParams, getWarehouseCountsController);
router.get("/:model/thumbs",requiresRoles(["followup","warehouse"], true), parseQueryParams, getThumbsController);
router.get("/:model/rating/:ratingType",requiresRoles(["followup","warehouse"], true), parseQueryParams, getRatingController);
router.get("/:model/support-categories",requiresRoles(["followup"], true), parseQueryParams, getSupportCategoryController);
router.get("/:model/followup-users", requiresRoles(["followup"], true), getFollowupUsersController);
router.get(
  "/:model/followup-assigned",
  requiresRoles(["followup"], true),
  parseQueryParams,
  getFollowupAssignedController
);


export default router;
