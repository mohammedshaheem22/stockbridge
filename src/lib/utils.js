export const SLOW_DAYS = 90;

export function daysSince(dateString) {
  const ms = Date.now() - new Date(dateString).getTime();
  return Math.max(0, Math.floor(ms / 86400000));
}

export function isSlowMoving(item) {
  return daysSince(item.last_used) >= SLOW_DAYS;
}

export function formatINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}