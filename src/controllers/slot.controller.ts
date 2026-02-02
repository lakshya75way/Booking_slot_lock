import { Request, Response, NextFunction } from "express";
import { slotService } from "../services/slot.service";
import { z } from "zod";

const idSchema = z.object({
  slotId: z.string().uuid(),
});

const bodySchema = z.object({
  userId: z.string().min(1),
});

export class SlotController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const slots = await slotService.getAllSlots();
      res.json(slots);
    } catch (error) {
      next(error);
    }
  }

  async getSlotState(req: Request, res: Response, next: NextFunction) {
    try {
      const { slotId } = idSchema.parse(req.params);
      const state = await slotService.getSlotState(slotId);
      res.json(state);
    } catch (error) {
      next(error);
    }
  }

  async lock(req: Request, res: Response, next: NextFunction) {
    try {
      const { slotId } = idSchema.parse(req.params);
      const { userId } = bodySchema.parse(req.body);
      const result = await slotService.lock(slotId, userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async confirm(req: Request, res: Response, next: NextFunction) {
    try {
      const { slotId } = idSchema.parse(req.params);
      const { userId } = bodySchema.parse(req.body);
      const result = await slotService.confirm(slotId, userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async release(req: Request, res: Response, next: NextFunction) {
    try {
      const { slotId } = idSchema.parse(req.params);
      const { userId } = bodySchema.parse(req.body);
      const result = await slotService.release(slotId, userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const slotController = new SlotController();
