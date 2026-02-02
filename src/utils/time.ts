export const LOCK_DURATION_SECONDS =
  Number(process.env.LOCK_DURATION_SECONDS) || 30;

export const isLockExpired = (lockedAt: Date | null | undefined): boolean => {
  if (!lockedAt) return true;
  const now = new Date().getTime();
  const expiryTime = lockedAt.getTime() + LOCK_DURATION_SECONDS * 1000;
  return now > expiryTime;
};

export const getExpiryTime = (lockedAt: Date): number => {
  return lockedAt.getTime() + LOCK_DURATION_SECONDS * 1000;
};
