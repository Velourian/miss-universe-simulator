import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { baselinePerformance } from "../src/scoring.mjs";
import { formatAttributeRating } from "../src/ratings.mjs";
import { sashFactorForTier, composureModifierRate, popularityModifierRate, organizationalFavorModifierRate } from "../src/modifiers.mjs";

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

const format = config.defaultEditionFormat;
assert.equal(format.prePageant.length, 7);
assert.deepEqual(format.beforePreliminaryShow.map(e => e.eventId), ["closedDoorInterview"]);
assert.deepEqual(format.preliminaryShow.map(e => e.eventId), ["swimsuit", "eveningGown", "nationalCostume"]);
const costume = format.preliminaryShow.find(e => e.eventId === "nationalCostume");
assert.equal(costume.kind, "award-only");
assert.equal(costume.affectsMainCompetition, false);
assert.equal(costume.award, "Best National Costume");
assert.ok(!format.qualification.candidateEvents.includes("nationalCostume"));
assert.deepEqual(format.finale.map(e => [e.eventId, e.participants, e.advance]), [["swimsuit", 20, 10], ["eveningGown", 10, 5], ["finalQA", 5, null]]);
assert.equal(format.crowning.placements.length, 5);

assert.equal(format.qualification.aggregation, "arithmetic-mean");
assert.deepEqual(format.qualification.relativeWeights, { closedDoorInterview: 1, swimsuit: 1, eveningGown: 1 });
assert.equal(format.scoreCarryover, "reset");
assert.ok(format.finale.every(round => round.includePreviousRoundScores === false));
assert.deepEqual(config.attributes.scale, { min: 0, max: 100, step: 1, unit: "tenths-of-visible-rating" });
assert.deepEqual(config.attributes.displayScale, { min: 0, max: 10, decimalPlaces: 1, divisor: 10 });
assert.deepEqual(config.officialScore, { min: 0, max: 10, decimalPlaces: 3 });
for (let i=0; i<=100; i++) assert.equal(formatAttributeRating(i), (i/10).toFixed(1));
assert.throws(() => formatAttributeRating(101));
assert.throws(() => formatAttributeRating(-1));
assert.throws(() => formatAttributeRating(9.4));
assert.equal(config.modifierRules.neutralRatingTenths, 50);
assert.equal(config.modifierRules.direction, "bidirectional");
for (const [tier, ratingTenths, modifierBasisPoints] of [
  ["diamond",100,50],["gold",80,25],["silver",60,0],
  ["green",40,0],["orange",20,-25],["red",0,-50]
]) {
  assert.deepEqual(sashFactorForTier(tier, config.modifierRules.sashFactor), {
    ratingTenths, modifierBasisPoints, modifierRate:modifierBasisPoints/10000
  });
}
assert.throws(() => sashFactorForTier("unknown",config.modifierRules.sashFactor));
for (const [rating,rate] of [[0,-0.3],[25,-0.15],[50,0],[75,0.025],[100,0.05]]) {
  assert.equal(composureModifierRate(rating, config.modifierRules),rate);
}
assert.throws(() => composureModifierRate(-1,config.modifierRules));
for (const [rating,popularity,favor] of [[0,-0.005,-0.01],[25,-0.0025,-0.005],[50,0,0],[75,0.0025,0.005],[100,0.005,0.01]]) {
  assert.equal(popularityModifierRate(rating,config.modifierRules),popularity);
  assert.equal(organizationalFavorModifierRate(rating,config.modifierRules),favor);
}
assert.throws(() => popularityModifierRate(101,config.modifierRules));
assert.throws(() => organizationalFavorModifierRate(-1,config.modifierRules));
console.log("Design foundation checks passed.");
