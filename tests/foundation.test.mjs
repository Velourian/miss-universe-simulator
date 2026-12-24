import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { baselinePerformance } from "../src/scoring.mjs";

const config = JSON.parse(readFileSync(new URL("../data/game-rules.json", import.meta.url), "utf8"));
const roster = JSON.parse(readFileSync(new URL("../data/delegations.json", import.meta.url), "utf8"));
const declarations = config.attributes.items;
const expected = { diamond: 5, gold: 9, silver: 6, green: 18, orange: 41, red: 92 };
assert.equal(roster.delegations.length, 171);
assert.equal(new Set(roster.delegations.map(d => d.name)).size, 171);
assert.equal(new Set(roster.delegations.map(d => d.id)).size, 171);
assert.deepEqual(Object.fromEntries(Object.keys(expected).map(tier => [tier, roster.delegations.filter(d => d.tier === tier).length])), expected);
assert.equal(declarations.length, 14);
assert.equal(new Set(declarations.map(a => a.id)).size, 14);
assert.equal(config.profileFields.length, 21);
assert.equal(config.judging.events.length, 6);
for (const event of config.judging.events) {
  assert.equal(Object.values(event.weights).reduce((a, b) => a + b, 0), 100);
  for (const key of Object.keys(event.weights)) assert.ok(declarations.some(a => a.id === key && a.role.endsWith("-scoring")));
  const scores = Object.fromEntries(Object.keys(event.weights).map(key => [key, 90]));
  assert.equal(baselinePerformance(scores, event.weights), 90);
}
assert.equal(baselinePerformance({ runway: 95, stagePresence: 90, fitness: 80, dynamism: 85 }, config.judging.events[0].weights), 89);
assert.throws(() => baselinePerformance({}, { runway: 100 }));
assert.throws(() => baselinePerformance({ runway: 101 }, { runway: 100 }));
assert.throws(() => baselinePerformance({ runway: 50 }, { runway: 99 }));
assert.throws(() => baselinePerformance({ runway: 50 }, { runway: -1 }));
console.log("Design foundation checks passed.");
