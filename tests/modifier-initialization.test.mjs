import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { seededRandom } from "../src/generation.mjs";
import { initializeModifierState, sashFactorForTier } from "../src/modifiers.mjs";

const rules = JSON.parse(readFileSync(new URL("../data/game-rules.json", import.meta.url),"utf8")).modifierRules;
const N=10000;
const summaries=[];
for (const [i,tier] of Object.keys(rules.sashFactor.byTier).entries()) {
  const random=seededRandom(202700+i);
  const profile={tier,attributes:{composure:82}};
  let sum=0,high=0,low=0,maximum=0;
  for(let k=0;k<N;k++){
    const s=initializeModifierState(profile,rules,random);
    assert.equal(s.baseComposureTenths,82);
    assert.equal(s.currentComposureTenths,82);
    assert.equal(s.organizationalFavorTenths,50);
    assert.equal(s.sashFactorTenths,sashFactorForTier(tier,rules.sashFactor).ratingTenths);
    assert.ok(Number.isInteger(s.popularityTenths)&&s.popularityTenths>=0&&s.popularityTenths<=100);
    assert.equal(profile.attributes.composure,82);
    sum+=s.popularityTenths;
    if(s.popularityTenths>=80)high++;
    if(s.popularityTenths<=50)low++;
    if(s.popularityTenths===100)maximum++;
  }
  summaries.push({tier,mean:sum/N/10,highPopularityRate:high/N,neutralOrLowerRate:low/N,maximumPopularityRate:maximum/N});
}
assert.ok(summaries.every((s,i)=>i===0||s.mean<summaries[i-1].mean));
assert.ok(summaries.every(s=>s.highPopularityRate>0&&s.neutralOrLowerRate>0));
assert.deepEqual(initializeModifierState({tier:"red",attributes:{composure:65}},rules,seededRandom(1)),
  initializeModifierState({tier:"red",attributes:{composure:65}},rules,seededRandom(1)));
assert.throws(()=>initializeModifierState({tier:"red",attributes:{composure:101}},rules,seededRandom(1)));
console.log(JSON.stringify({sampleSize:N*summaries.length,summaries},null,2));
