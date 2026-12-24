// Stored ratings are integer tenths. Keep the generation engine in its exact
// internal 0-100 scale, while player-facing attribute displays use 0.0-10.0.
export function formatAttributeRating(value) {
  if (!Number.isInteger(value) || value < 0 || value > 100) {
    throw new RangeError("Stored attribute rating must be an integer from 0 to 100");
  }
  return (value / 10).toFixed(1);
}
