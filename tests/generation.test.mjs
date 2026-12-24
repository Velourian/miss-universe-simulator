import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { seededRandom, generateCompetitiveProfile } from "../src/generation.mjs";
import { baselinePerformance } from "../src/scoring.mjs";

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const config = read("../data/generation-experiment.json");
const rules = read("../data/game-rules.json");
const roster = read("../data/delegations.json");
const events = ["swimsuit", "eveningGown", "finalQA"].map(id =>
  rules.judging.events.find(e => e.id === id));
const expectedKeys = rules.attributes.items
  .filter(a => a.role.endsWith("-scoring") || a.id === "composure")
  .map(a => a.id).sort();

assert.deepEqual(generateCompetitiveProfile("red", config, seededRandom(42)),
  generateCompetitiveProfile("red", config, seededRandom(42)));
assert.throws(() => generateCompetitiveProfile("unknown", config, seededRandom(1)));
assert.throws(() => seededRandom(-1));

const N = 10000;
const summaries = [];
for (const [i, tier] of Object.keys(config.preparationByTier).entries()) {
  const rng = seededRandom(123456 + i);
  let average = 0, elite = 0, strong = 0, eliteOne = 0, any100 = 0;
  let runway = 0, wardrobe = 0, substance = 0, authenticity = 0;
  let stageSpecialist = 0, speakingSpecialist = 0;
  for (let k = 0; k < N; k++) {
    const { attributes: a } = generateCompetitiveProfile(tier, config, rng);
    assert.deepEqual(Object.keys(a).sort(), expectedKeys);
    assert.ok(Object.values(a).every(v => Number.isInteger(v) && v >= 0 && v <= 100));
    let scores = events.map(e => baselinePerformance(a, e.weights));
    const overall = scores.reduce((s,v) => s+v,0) / scores.length;
    average += overall;
    if (overall >= 90) elite++;
    if (overall >= 80) strong++;
    if (Math.max(...scores) >= 90) eliteOne++;
    if (Object.values(a).some(v => v === 100)) any100++;
    runway += a.runway; wardrobe += a.wardrobeStyling;
    substance += a.substance; authenticity += a.authenticity;
    const stage = (scores[0] + scores[1])/2, speaking = scores[2];
    if (stage - speaking >= 10) stageSpecialist++;
    if (speaking - stage >= 10) speakingSpecialist++;
  }
  summaries.push({ tier, count:N, average:average/N, strongRate:strong/N,
    overallEliteRate:elite/N, eventEliteRate:eliteOne/N, any100Rate:any100/N,
    runway:runway/N, wardrobe:wardrobe/N, substance:substance/N,
    authenticity:authenticity/N, stageSpecialist:stageSpecialist/N,
    speakingSpecialist:speakingSpecialist/N });
}
assert.ok(summaries.every((a,i) => i===0 || summaries[i-1].average > a.average),
  "Average results should broadly reflect tier order");
assert.ok(summaries.every(a => a.overallEliteRate > 0), "Every tier must generate elite all-rounders");
assert.ok(summaries[0].runway - summaries[5].runway > summaries[0].substance - summaries[5].substance);
assert.ok(summaries.every(a => a.stageSpecialist > 0 && a.speakingSpecialist > 0));
console.log(JSON.stringify({ sampleSize:N*summaries.length, summaries,
  expectedEliteFullRoster: summaries.reduce((s,a)=>s+a.overallEliteRate*roster.delegations.filter(d=>d.tier===a.tier).length,0),
  notes: "Baseline finale scores only, equally averaged; no judges, composure or other modifiers." }, null, 2));
