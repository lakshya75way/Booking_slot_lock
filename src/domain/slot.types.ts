export type SlotStatus = "AVAILABLE" | "LOCKED" | "BOOKED";

export type UserId = string;

export interface Slot {
  id: string;
  startTime: Date;
  endTime: Date;
  status: SlotStatus;
  lockedBy?: UserId | null;
  lockedAt?: Date | null;
  bookedBy?: UserId | null;
  bookedAt?: Date | null;
}

export interface LockSlotRequest {
  userId: UserId;
}

export interface LockSlotResponse {
  success: true;
  expiresAt: number;
}

export interface ConfirmSlotRequest {
  userId: UserId;
}

export interface ConfirmSlotResponse {
  success: true;
}

export interface ReleaseSlotRequest {
  userId: UserId;
}

export interface SlotStateResponse {
  id: string;
  status: SlotStatus;
  lockedBy?: UserId;
  lockExpiresAt?: number;
}
