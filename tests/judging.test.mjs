import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { seededRandom, generateCompetitiveProfile } from "../src/generation.mjs";
import { individualWeights, generateJudgingPanels, scoreWithPanel } from "../src/judging.mjs";
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const rules = read("../data/game-rules.json");
const exp = read("../data/judging-experiment.json");
const gen = read("../data/generation-experiment.json");
const roster = read("../data/delegations.json").delegations;
const events = rules.judging.events;
assert.deepEqual(rules.judging.panelComposition, {default:"same",options:["same","separate"],status:"confirmed"});
assert.throws(() => generateJudgingPanels(events, "unknown", exp));
const panel = generateJudgingPanels(events, "same", exp, seededRandom(2390));
assert.strictEqual(panel.preliminary, panel.finale);
const split = generateJudgingPanels(events, "separate", exp, seededRandom(2390));
assert.notStrictEqual(split.preliminary, split.finale);
assert.notEqual(split.preliminary[0].id, split.finale[0].id);
assert.deepEqual(panel, generateJudgingPanels(events, "same", exp, seededRandom(2390)));
for (const j of panel.preliminary) {
  for (const e of events) {
    const w = j.weightsByEvent[e.id];
    assert.ok(Math.abs(Object.values(w).reduce((a,b)=>a+b,0)-100)<1e-8);
    for (const k of Object.keys(w)) assert.ok(w[k]>=0 && w[k]<=100 &&
      Math.abs(w[k]-e.weights[k])<=exp.criterionDeviationMaxPercentagePoints+1e-8);
  }
}
assert.deepEqual(individualWeights({a:100,b:0},{a:1},5),{a:100,b:0});
assert.deepEqual(individualWeights({a:98,b:2},{a:1,b:-1},5),{a:100,b:0});
assert.throws(()=>individualWeights({a:99},{a:1},5));
const neutral = generateJudgingPanels(events, "same", {...exp, panelSize:1,
  criterionDeviationMaxPercentagePoints:0, leniencyOffsetMaxScorePoints:0,
  inconsistencyAmplitudeMinScorePoints:0, inconsistencyAmplitudeMaxScorePoints:0}, seededRandom(4));
assert.equal(scoreWithPanel({runway:90,stagePresence:85,fitness:80,dynamism:95}, "swimsuit", neutral.finale, seededRandom(8)).displayScore,"8.800");
const perfect = Object.fromEntries(rules.attributes.items.filter(a=>a.role.endsWith("-scoring")).map(a=>[a.id,100]));
assert.equal(scoreWithPanel(perfect,"swimsuit",neutral.finale,seededRandom(8)).displayScore,"10.000");
const sample = scoreWithPanel({runway:90,stagePresence:85,fitness:80,dynamism:95}, "swimsuit", panel.finale, seededRandom(8));
assert.equal(sample.ballots.length,7);
assert.equal(sample.totalTenths, sample.ballots.reduce((s,b)=>s+b.scoreTenths,0));
assert.equal(sample.displayScore,(sample.totalTenths/70).toFixed(3));
const rng = seededRandom(88888);
let evaluations=0;
for (const d of roster) {
  const {attributes}=generateCompetitiveProfile(d.tier,gen,rng);
  for(const e of events) {
    const result=scoreWithPanel(attributes,e.id,panel.finale,rng);
    assert.ok(result.score>=0 && result.score<=10);
    assert.ok(result.ballots.every(b=>Number.isInteger(b.scoreTenths)&&b.scoreTenths>=0&&b.scoreTenths<=100));
    evaluations++;
  }
}
console.log(JSON.stringify({ panelSize:panel.finale.length, evaluations, individualBallots:evaluations*7, sample },null,2));
