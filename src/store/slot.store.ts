import prisma from "../lib/prisma";
import { SlotStatus as PrismaStatus } from "@prisma/client";
import { Slot, SlotStatus, UserId } from "../domain/slot.types";
import { LOCK_DURATION_SECONDS } from "../utils/time";

export class SlotStore {
  private mapStatus(status: PrismaStatus): SlotStatus {
    return status as SlotStatus;
  }

  async findById(id: string): Promise<Slot | null> {
    const slot = await prisma.slot.findUnique({ where: { id } });
    if (!slot) return null;
    return {
      ...slot,
      status: this.mapStatus(slot.status),
    };
  }

  async getAll(): Promise<Slot[]> {
    const slots = await prisma.slot.findMany({ orderBy: { startTime: "asc" } });
    return slots.map((s) => ({ ...s, status: this.mapStatus(s.status) }));
  }

  async atomicLock(
    slotId: string,
    userId: UserId,
    now: Date,
  ): Promise<Slot | null> {
    const expiryThreshold = new Date(
      now.getTime() - LOCK_DURATION_SECONDS * 1000,
    );

    const result = await prisma.slot.updateMany({
      where: {
        id: slotId,
        OR: [
          { status: PrismaStatus.AVAILABLE },
          {
            status: PrismaStatus.LOCKED,
            lockedAt: { lt: expiryThreshold },
          },
        ],
      },
      data: {
        status: PrismaStatus.LOCKED,
        lockedBy: userId,
        lockedAt: now,
      },
    });

    if (result.count === 0) return null;
    return this.findById(slotId);
  }

  async atomicBook(
    slotId: string,
    userId: UserId,
    now: Date,
  ): Promise<Slot | null> {
    const expiryThreshold = new Date(
      now.getTime() - LOCK_DURATION_SECONDS * 1000,
    );

    const result = await prisma.slot.updateMany({
      where: {
        id: slotId,
        status: PrismaStatus.LOCKED,
        lockedBy: userId,
        lockedAt: { gte: expiryThreshold },
      },
      data: {
        status: PrismaStatus.BOOKED,
        bookedBy: userId,
        bookedAt: now,
        lockedBy: null,
        lockedAt: null,
      },
    });

    if (result.count === 0) {
      const slot = await this.findById(slotId);
      if (slot && slot.status === "BOOKED" && slot.bookedBy === userId) {
        return slot;
      }
      return null;
    }
    return this.findById(slotId);
  }

  async atomicRelease(slotId: string, userId: UserId): Promise<boolean> {
    const result = await prisma.slot.updateMany({
      where: {
        id: slotId,
        status: PrismaStatus.LOCKED,
        lockedBy: userId,
      },
      data: {
        status: PrismaStatus.AVAILABLE,
        lockedBy: null,
        lockedAt: null,
      },
    });

    return result.count > 0;
  }
}

export const slotStore = new SlotStore();
