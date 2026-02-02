import { Slot, SlotStatus, UserId } from "./slot.types";
import { isLockExpired } from "../utils/time";

export const canLock = (slot: Slot): boolean => {
  return (
    slot.status === "AVAILABLE" ||
    (slot.status === "LOCKED" && isLockExpired(slot.lockedAt))
  );
};

export const canConfirm = (slot: Slot, userId: UserId): boolean => {
  return (
    slot.status === "LOCKED" &&
    slot.lockedBy === userId &&
    !isLockExpired(slot.lockedAt)
  );
};

export const canRelease = (slot: Slot, userId: UserId): boolean => {
  return slot.status === "LOCKED" && slot.lockedBy === userId;
};

export const getEffectiveStatus = (slot: Slot): SlotStatus => {
  if (slot.status === "LOCKED" && isLockExpired(slot.lockedAt)) {
    return "AVAILABLE";
  }
  return slot.status;
};
