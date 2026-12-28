export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const accuracy = p => p.shots ? Math.round(100 * p.hits / p.shots) : 0;
export const clockText = ms => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
