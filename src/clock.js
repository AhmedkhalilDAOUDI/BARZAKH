// The hour in the game. A whole day takes sixteen minutes: people by day, demons by night.
export const DAWN = 6 * 60, DUSK = 19 * 60, TICKS = 40; // ticks to one minute of the clock
export const isDay = (m) => m >= DAWN && m < DUSK;
export const onward = (m) => (m + 1 / TICKS) % 1440;
export const turned = (m) => (isDay(m) ? DUSK + 60 : DAWN + 120); // where the switch puts the clock: well into the other half
export const hour = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60 / 10) * 10).padStart(2, '0')}`;
