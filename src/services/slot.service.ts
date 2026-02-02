import { slotStore } from "../store/slot.store";
import { UserId, Slot, SlotStateResponse } from "../domain/slot.types";
import { ConflictError, NotFoundError, ForbiddenError } from "../utils/errors";
import { isLockExpired, getExpiryTime } from "../utils/time";

export class SlotService {
  async getSlotState(slotId: string): Promise<SlotStateResponse> {
    const slot = await slotStore.findById(slotId);
    if (!slot) throw new NotFoundError("Slot not found");

    const effectiveStatus =
      slot.status === "LOCKED" && isLockExpired(slot.lockedAt)
        ? "AVAILABLE"
        : slot.status;

    return {
      id: slot.id,
      status: effectiveStatus,
      lockedBy:
        effectiveStatus === "LOCKED" ? slot.lockedBy || undefined : undefined,
      lockExpiresAt:
        slot.status === "LOCKED" && slot.lockedAt
          ? getExpiryTime(slot.lockedAt)
          : undefined,
    };
  }

  async getAllSlots(): Promise<Slot[]> {
    const slots = await slotStore.getAll();
    return slots.map((slot) => {
      if (slot.status === "LOCKED" && isLockExpired(slot.lockedAt)) {
        return {
          ...slot,
          status: "AVAILABLE" as const,
          lockedBy: null,
          lockedAt: null,
        };
      }
      return slot;
    });
  }

  async lock(slotId: string, userId: UserId) {
    const now = new Date();
    const slot = await slotStore.atomicLock(slotId, userId, now);

    if (!slot) {
      const current = await slotStore.findById(slotId);
      if (!current) throw new NotFoundError("Slot not found");

      if (
        current.status === "LOCKED" &&
        current.lockedBy === userId &&
        !isLockExpired(current.lockedAt)
      ) {
        return {
          success: true as const,
          expiresAt: getExpiryTime(current.lockedAt!),
        };
      }

      throw new ConflictError(
        "Slot is already locked or booked by another user",
      );
    }

    return { success: true as const, expiresAt: getExpiryTime(slot.lockedAt!) };
  }

  async confirm(slotId: string, userId: UserId) {
    const now = new Date();
    const slot = await slotStore.atomicBook(slotId, userId, now);

    if (!slot) {
      const current = await slotStore.findById(slotId);
      if (!current) throw new NotFoundError("Slot not found");

      if (current.status === "BOOKED" && current.bookedBy !== userId) {
        throw new ConflictError("Slot already booked by another user");
      }

      if (current.status === "BOOKED" && current.bookedBy === userId) {
        return { success: true as const };
      }

      if (
        current.status === "AVAILABLE" ||
        (current.status === "LOCKED" && isLockExpired(current.lockedAt))
      ) {
        throw new ConflictError("Lock has expired or slot is available");
      }

      if (current.lockedBy !== userId) {
        throw new ForbiddenError("You do not own the lock for this slot");
      }

      throw new ConflictError("Could not confirm booking");
    }

    return { success: true as const };
  }

  async release(slotId: string, userId: UserId) {
    const released = await slotStore.atomicRelease(slotId, userId);

    if (!released) {
      const current = await slotStore.findById(slotId);
      if (!current) throw new NotFoundError("Slot not found");

      if (current.status === "AVAILABLE") return { success: true as const };

      if (current.lockedBy !== userId && current.status === "LOCKED") {
        throw new ForbiddenError("You do not own this lock");
      }
    }

    return { success: true as const };
  }
}

export const slotService = new SlotService();
