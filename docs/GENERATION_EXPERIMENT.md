# Experimental contestant generation — first calibration

Status: provisional. The generation architecture and naturally emerging strengths (no predefined archetype) are approved. Numerical settings in [generation-experiment.json](../data/generation-experiment.json) are not finalized.

## Mechanics

A fictional delegate receives a shared personal potential (same mean of 80 and standard deviation 10 for all tiers) and a separate competitive preparation draw (tier-specific means 88/84/80/76/72/68, standard deviations 5/6/7/8/10/12). No nationality determines innate talent. The values are fictional game parameters.

For each trait the baseline blends potential with preparation, using preparation sensitivity of 70% (high), 40% (moderate) or 10% (low). Shared stage/speaking variation (standard deviation 6) allows related abilities to co-vary; independent variation (SD 6) creates different strengths. Wardrobe/Styling and Base Composure do not inherit a stage or speaking specialty. Attributes are rounded and constrained to 0–100. These are not body measurements, real-world ratings, or health assessments. Maximum potential is shared by all tiers. Latent potential/preparation are diagnostic calculations, not new principal attributes.

The prototype produces the ten scoring attributes and Base Composure only. Sash Factor, Popularity and Organizational Favor are not initialized because those parameters have not been finalized. Biographical and country-specific name generation is a later phase.

## Seeded statistical test

Ran 10,000 independent fictional profiles per tier (60,000 total) with deterministic seeds; all 60,000 have valid ratings. The overall baseline is the average of the three approved finale baseline scores (Swimsuit, Evening Gown, Q&A), before judges or modifiers. Strong = 80+ overall; exceptional = 90+ overall, not a win probability. One exceptional event = at least one baseline finale score 90+.

| Tier | Mean baseline /100 | Strong | Exceptional overall | One exceptional event | At least one attribute = 100 |
|---|---:|---:|---:|---:|---:|
| Diamond | 83.90 | 72.33% | 19.66% | 42.54% | 31.08% |
| Gold | 81.78 | 60.67% | 12.93% | 32.38% | 23.34% |
| Silver | 79.83 | 49.65% | 8.60% | 25.26% | 18.80% |
| Green | 77.94 | 40.62% | 5.94% | 21.01% | 15.86% |
| Orange | 75.73 | 31.42% | 4.38% | 16.66% | 13.31% |
| Red | 73.67 | 24.54% | 3.49% | 13.78% | 11.40% |

All tiers produced stage-oriented and communication-oriented profiles without forced archetypes. Mean Runway was 85.24 in Diamond and 71.63 in Red, compared with mean Substance of 80.55 and 78.67, which confirms stronger tier influence on trained skills in this experiment.

With all 171 delegations entered and these measured rates, the expectation is approximately 8.74 exceptional-overall delegates, including about 0.98 from the 5 Diamond delegations and 3.21 from the 92 Red delegations. This is an expectation from the generated baseline distribution, not a prediction of placements. Large tier populations matter; lower-tier breakthroughs should occur, but final distribution cannot be evaluated until judge and modifier mechanics exist.

## Outstanding balance risks

- About 31% of Diamond profiles hit 100 on at least one of 11 generated ratings, so assess whether the upper rating cap is creating too many perfect attributes.
- The stage/speaking specialization model is correlated by design; confirm that it creates the desired variety.
- No score multipliers, judges, competition eliminations or actual wins are simulated. Composure is generated as a base attribute only.
- Mean preparation is not the same as overall baseline score; review the table before approving any generation ranges.

## Reproduce

From the repository root, run:

```sh
node tests/foundation.test.mjs
node tests/generation.test.mjs
```

No dependencies or network access are required. Development may revise the experimental configuration separately from approved game rules.
