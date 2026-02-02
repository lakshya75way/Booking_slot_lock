import { Router } from "express";
import { slotController } from "../controllers/slot.controller";

const router = Router();

router.get("/", slotController.getAll.bind(slotController));
router.get("/:slotId", slotController.getSlotState.bind(slotController));
router.post("/:slotId/lock", slotController.lock.bind(slotController));
router.post("/:slotId/confirm", slotController.confirm.bind(slotController));
router.post("/:slotId/release", slotController.release.bind(slotController));

export default router;
