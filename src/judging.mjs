import { baselinePerformance } from "./scoring.mjs";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function individualWeights(baseline, preferences, maxDeviation) {
  const entries = Object.entries(baseline);
  if (!entries.length || entries.some(([, w]) => !Number.isFinite(w) || w < 0 || w > 100) ||
      Math.abs(entries.reduce((s, [, w]) => s + w, 0) - 100) > 1e-8) {
    throw new RangeError("Invalid baseline event weights");
  }
  if (!Number.isFinite(maxDeviation) || maxDeviation < 0 || maxDeviation > 100) {
    throw new RangeError("Invalid criterion deviation");
  }
  const active = entries.filter(([, w]) => w > 0);
  for (const [key] of active) {
    if (!Number.isFinite(preferences[key]) || Math.abs(preferences[key]) > 1) {
      throw new RangeError("Missing or invalid preference: " + key);
    }
  }
  const sorted = active.sort(([a], [b]) => preferences[a] - preferences[b] || a.localeCompare(b));
  const result = { ...baseline };
  // Pair the least and most valued criteria. Transfer weight without changing
  // totals, exceeding either criterion's bound, or activating disabled criteria.
  for (let i = 0; i < Math.floor(sorted.length / 2); i++) {
    const [low, lowWeight] = sorted[i];
    const [high, highWeight] = sorted[sorted.length - 1 - i];
    const amount = Math.min(maxDeviation * (preferences[high] - preferences[low]) / 2,
      lowWeight, 100 - highWeight);
    result[low] -= amount;
    result[high] += amount;
  }
  return result;
}

function generatePanel(events, experiment, random, prefix) {
  if (!Number.isInteger(experiment.panelSize) || experiment.panelSize < 1 ||
      experiment.panelSize > 100 || typeof random !== "function" || !Array.isArray(events)) {
    throw new RangeError("Invalid panel size, random source, or events");
  }
  const { leniencyOffsetMaxScorePoints: bias, inconsistencyAmplitudeMinScorePoints: min,
    inconsistencyAmplitudeMaxScorePoints: max, criterionDeviationMaxPercentagePoints: deviation } = experiment;
  if (![bias, min, max, deviation].every(v => Number.isFinite(v) && v >= 0) || max < min) {
    throw new RangeError("Invalid judge experiment settings");
  }
  const criteria = [...new Set(events.flatMap(e => Object.keys(e.weights)))];
  return Array.from({ length: experiment.panelSize }, (_, index) => {
    const preferences = Object.fromEntries(criteria.map(k => [k, 2 * random() - 1]));
    return {
      id: prefix + "-" + (index + 1),
      preferences,
      leniencyOffset: (2 * random() - 1) * bias,
      inconsistencyAmplitude: min + random() * (max - min),
      weightsByEvent: Object.fromEntries(events.map(e => [e.id, individualWeights(e.weights, preferences, deviation)]))
    };
  });
}

// The shared arrangement preserves judge identities and criterion preferences
// across every round. Separate panels receive independent generated identities.
export function generateJudgingPanels(events, arrangement, experiment, random = Math.random) {
  if (arrangement !== "same" && arrangement !== "separate") throw new RangeError("Unknown panel arrangement");
  if (arrangement === "same") {
    const panel = generatePanel(events, experiment, random, "shared");
    return { preliminary: panel, finale: panel };
  }
  return {
    preliminary: generatePanel(events, experiment, random, "preliminary"),
    finale: generatePanel(events, experiment, random, "finale")
  };
}

// This provisional module evaluates the scoring criteria only. No composure,
// sash, popularity, organizational favor, or common performance variation yet.
export function scoreWithPanel(ratings, eventId, panel, random = Math.random) {
  if (!Array.isArray(panel) || !panel.length || typeof random !== "function") {
    throw new RangeError("A non-empty judging panel and random source are required");
  }
  const ballots = panel.map(judge => {
    const weights = judge.weightsByEvent[eventId];
    if (!weights || !Number.isFinite(judge.leniencyOffset) ||
        !Number.isFinite(judge.inconsistencyAmplitude) || judge.inconsistencyAmplitude < 0) {
      throw new RangeError("Invalid judge/event configuration");
    }
    const baseline = baselinePerformance(ratings, weights) / 10;
    const noise = (2 * random() - 1) * judge.inconsistencyAmplitude;
    const score = clamp(baseline + judge.leniencyOffset + noise, 0, 10);
    // Individual ballots are exact integer tenths; use total tenths for ties
    // among contestants assessed by panels with the same judge count.
    const scoreTenths = Math.round(score * 10);
    return { judgeId: judge.id, scoreTenths, displayScore: (scoreTenths / 10).toFixed(1) };
  });
  const totalTenths = ballots.reduce((s, ballot) => s + ballot.scoreTenths, 0);
  const mean = totalTenths / (10 * ballots.length);
  return { ballots, totalTenths, judgeCount: ballots.length, score: mean, displayScore: mean.toFixed(3) };
}
