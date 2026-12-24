# Miss Universe Simulator — Living Game Design Document

**Status:** V1 design foundation; not a playable release. This is an unofficial fan-made simulation of fictional delegates, using original game mechanics. No affiliation with the real pageant organization is claimed. All ratings, institutional preferences, and judging formulas are fictional simulation rules, not factual assessments of any real delegation, contestant, or organization.

## 1. Scope and player experience (agreed)

- V1 focuses on one international edition, beginning after national selections have already occurred. The national pageant system is outside the playable scope.
- Long-term ambition: persistent pageant universe, with national competitions and franchise management, evolving delegation strength, and historical records.
- The player configures an edition extensively before the pageant and observes the autonomous competition afterward (spectator mode). The simulator determines results.
- Full arrivals-to-crowning experience; adjustable pace with event-by-event, day-by-day and skip options. Skipping should still simulate intervening events.
- Edition settings should support participating delegations, year, host, phases and elimination formats, scoring rules, judging and information visibility.
- Browser-first HTML/CSS/JavaScript, JSON configuration and data, compatible with GitHub Pages. Local saves and import/export are future implementation tasks.
- Public perception may differ from official results. Visibility settings can show attributes, scores and predictions live, descriptively, after coronation, or hide them; visibility itself must not affect results.

## 2. Delegations (agreed)

The user provided the exact set of 171 unique delegation labels and six tier assignments. See [delegations.json](../data/delegations.json). Counts: Diamond 5, Gold 9, Silver 6, Green 18, Orange 41, Red 92.

Tiers serve two purposes: influence the consistency of contestant generation and determine the Sash Factor attribute. Every tier has the same maximum attainable potential; no tier is guaranteed to place or excluded from winning. The tier is a fictional pageant-system reputation/preparation parameter, not a claim that nationality determines innate ability. All labels are retained as supplied, including territories and separate delegations. Congo and Persia need identity clarification before linking flags and name/hometown data; no country codes have been assumed.

## 3. Contestant profiles (agreed)

The 21 selected profile fields are recorded in [game-rules.json](../data/game-rules.json): First name, Surname, Age, Represented country, Hometown, Height, Date of birth, Occupation, Educational attainment, Languages spoken, Hobbies and interests, Short biography, Advocacy, Field of study, Previous pageant experience, Training background, Modeling experience, Previous international competition, Eye color, Hair color, Hairstyle.

Profiles must be fictional and coherent; age computed from birth date and edition date, realistic relationships between educational background, occupation and experience, culturally appropriate naming conventions, and biographies assembled from profile facts. Physical appearance and biographical fields must not automatically determine skill scores. Portraits are not required by the current profile spec.

### Generation architecture (agreed principle; numerical parameters open)

Option B: generate an overall individual potential, then individual strengths and weaknesses around it. Delegation tier influences preparation and resource-dependent attributes more than individual traits; all tiers can generate exceptional contestants. Do not evaluate nationality as innate talent. Use shared potential plus individual variation, not independent uniform random attributes.

Proposed sensitivity (not locked): high = Runway, Stage Presence, Elegance, Wardrobe/Styling; moderate = Dynamism, Fitness, Communication, Quick Thinking, Composure; low = Substance, Authenticity. Proposed preparation averages 88, 84, 80, 76, 72, 68 in descending tier order, with wider variation for lower tiers. These are test values, not runtime rules. Option B (emergent strengths, no predefined archetypes) is now approved. Exact distributions, correlations and bounds are open. The initial isolated prototype and its statistical results are documented in [GENERATION_EXPERIMENT.md](GENERATION_EXPERIMENT.md). Descriptive labels may be added later based on generated abilities, without scoring effects. Sash Factor is inherited from tier, Popularity and Organizational Favor should be initialized separately and evolve through the pageant.

## 4. Fourteen principal attributes (agreed)

Ratings are stored as exact whole numbers from 0–100 (each represents one tenth of a visible rating). Display all contestant and modifier attributes on a 0.0–10.0 scale with one decimal place; 94 is displayed as 9.4. This retains 101 possible ratings and the original generation experiments without changing their probabilities. Ten scoring attributes (nine personal plus Wardrobe/Styling) and four modifiers. Momentum is incorporated into current Composure rather than creating another principal attribute.

| # | Attribute | Role | Definition |
|---:|---|---|---|
| 1 | Runway | personal-scoring | Walking technique, posture, posing, turns and movement execution. |
| 2 | Stage Presence | personal-scoring | Command of attention, charisma and projection. |
| 3 | Fitness | personal-scoring | Abstract physical presentation and conditioning; not derived from body measurements or health metrics. |
| 4 | Dynamism | personal-scoring | Energy, vitality, fluidity and expressiveness. |
| 5 | Elegance | personal-scoring | Grace, sophistication and refinement. |
| 6 | Communication | personal-scoring | Articulation, clarity, eloquence and effectiveness of delivery. |
| 7 | Substance | personal-scoring | Depth, relevance, knowledge and meaningfulness of responses. |
| 8 | Authenticity | personal-scoring | Sincerity, individuality and genuineness. |
| 9 | Quick Thinking | personal-scoring | Ability to formulate effective responses spontaneously. |
| 10 | Wardrobe/Styling | external-scoring | Quality, suitability and coordination of wardrobe and styling. |
| 11 | Composure | personal-modifier | Mental resilience; current composure modifies overall performance without changing underlying criteria. |
| 12 | Sash Factor | background-modifier | Delegation reputation; derived from competitive tier. |
| 13 | Popularity | public-modifier | Public recognition, enthusiasm and support for the individual delegate. |
| 14 | Organizational Favor | institutional-modifier | Fictional simulated organizational preference; not a claim about the real organization. |

Fitness is an abstract fictional competition-presentation parameter and does not use height, weight, BMI, or advice about dieting. Wardrobe/Styling is a resource/presentation rating, distinct from personal abilities.

## 5. Competitive events and baseline judging (agreed)

The judge model is hybrid and semi-standardized: event criteria determine the official baseline weights; individual judges may vary priorities within allowed bounds, while keeping their weights valid. Baseline weights should be configurable. The preferred moderate discretion was discussed with a provisional ±5 percentage-point bound; exact judge characteristics, discretion levels, aggregation and tie-breaks are open.

Closed-door interview philosophy: equally value the individual and suitability as a titleholder; the later streamlined approved weights supersede the original nine-criterion numerical rubric. No additional separate 50/50 numeric aggregation is implemented at this stage.

| Event | Phase(s) | Default weights |
|---|---|---|
| Swimsuit | preliminary, finale | Runway 40%; Stage Presence 20%; Fitness 20%; Dynamism 20% |
| Evening Gown | preliminary, finale | Runway 40%; Stage Presence 20%; Wardrobe/Styling 20%; Elegance 20% |
| Closed-door Interview | preliminary | Communication 30%; Substance 30%; Authenticity 30%; Quick Thinking 10% |
| Onstage Interview | finale | Communication 40%; Substance 20%; Authenticity 30%; Quick Thinking 10% |
| Final Q&A | finale | Communication 40%; Substance 20%; Authenticity 20%; Quick Thinking 20% |
| Final Statement | finale | Communication 40%; Substance 35%; Authenticity 25% |

Panel composition is configurable (confirmed): same panel across closed-door interview, preliminary competitions and finale by default, or distinct preliminary and finale panels. The initial [judging experiment](../data/judging-experiment.json) uses seven procedurally generated judges, each with persistent criterion preferences, a leniency offset (±0.3 score points), and a per-ballot uniform inconsistency range (judge-specific amplitude from 0.05 to 0.25 score points). Individual weights differ by at most 5 percentage points, sum to 100, and do not activate zero-weight criteria. Individual ballots are stored in exact integer tenths and the arithmetic mean displayed to three decimal places. Panel size, numerical preferences, scoring precision, and aggregation remain provisional. The isolated [judging module](../src/judging.mjs) does not yet apply contestants' modifiers or common event-level performance variation. A seeded test assessed all 171 fictional generated delegates across all six competitive event profiles (1,026 evaluations, 7,182 ballots), verified both panel arrangements, score bounds, valid weight totals, deterministic panels and score aggregation.

The four modifiers are excluded from baseline criterion weights. Official competition scores use a 0–10 scale and three displayed decimal places. The individual judges' 0–10 scoring scale is agreed in principle; one-decimal precision is a proposal pending panel design. Internal baseline performance is 0–100 (tenths of the 0–10 scale). Modifier arithmetic, floor/clamp order, judge aggregation, exact comparison and ties remain open; round only as required by the chosen scoring rules. Score reset is confirmed for the default format. The baseline module calculates only the weighted internal performance, not an official judge score.

Onstage Interview is an optional historical-style event; Final Statement is optional. Opening Statement was discussed as another optional historical-style round (proposed Communication 40%, Substance 20%, Authenticity 40%), awaiting confirmation. Distinguish prepared statements, impromptu topics, and Q&A; multiple Q&A rounds may be supported. Modern core format is swimsuit, evening gown and Q&A. Exact advancement counts and whether scores reset/carry are configurable design tasks.

## 6. Modifiers (all four default curves confirmed)

- **Composure (personal):** Base Composure is persistent; Current Composure changes due to events, pressure and momentum. Only Current Composure changes the overall performance; underlying criterion ratings never change merely because of temporary composure. All four modifiers are bidirectional and have a neutral rating of 5.0 (50 stored tenths). The earlier neutral-7.5 curve is superseded by the confirmed piecewise-linear curve: at 0.0, −30%; 2.5, −15%; 5.0, neutral; 7.5, +2.5%; 10.0, +5%. Interpolate linearly below and above 5.0. Event changes, recovery toward base and caps still require balancing.
- **Sash Factor (background):** tier-derived reputation. Confirmed default tier mapping: Diamond 10.0 / +0.50%, Gold 8.0 / +0.25%, Silver 6.0 / 0.00%, Green 4.0 / 0.00%, Orange 2.0 / −0.25%, Red 0.0 / −0.50%. The two middle tiers are neutral, intentionally. Sash rating is inherited and fixed in an edition. The modifier is a relative adjustment to the score (0.50% corresponds to a factor of 1.005), not an increase of 0.50 score points. Exact values are stored in integer basis points.
- **Popularity (public):** dynamic individual public support, not the same as delegation reputation. Confirmed default symmetric linear curve: −0.50% at 0.0, neutral at 5.0, +0.50% at 10.0. Initialization is random with tier-related fanbase influence (approved); initial distribution parameters are provisional. Event updates remain open.
- **Organizational Favor (institutional):** dynamic fictional preference of the simulated organization, independent of real-world assertions. Confirmed default symmetric linear curve: −1.00% at 0.0, neutral at 5.0, +1.00% at 10.0. Initialize at 5.0 (neutral); event updates remain open.

**Initial modifier state:** Current Composure begins at generated Base Composure; Sash Factor is fixed by tier; Organizational Favor starts at 5.0; individual Popularity is sampled around a tier-specific average. The experimental averages (0–10 display scale) are Diamond 7.0, Gold 6.5, Silver 6.0, Green 5.5, Orange 5.0, Red 4.5, with a common normal standard deviation 2.0, clamped to the 0–10 rating scale. All tiers can generate a very popular or relatively unpopular delegate; no individual popularity is guaranteed. The distributions are game parameters for calibration, not claims about real fanbases. Keep the tier influence modest and evaluate the combined generation/sash/popularity advantage in future full-edition tests.

Avoid double-counting: tier influences generation once, not a second training bonus in judging; popularity and favor must not simply duplicate sash. Momentum affects Current Composure instead of directly scoring. Performance variation is an event-level random calculation, not a permanent attribute. All four default modifier curves and the universal neutral point are confirmed; the exact application order, event updates and optional strength settings remain to be finalized. The scoring engine does not yet apply any modifiers. Keep optional influence configurable to support merit-only judging.

## 7. Pageant journey and awards (agreed event list)

Pre-pageant activities: Arrivals and registration; Official portraits; Orientation; Rehearsals; Cultural excursions; Media interviews; Charity and advocacy events. These should support narrative, public perception and temporary condition changes, normally without direct official scoring.

Special awards: Best National Costume; Miss Congeniality; Miss Photogenic; Best in Swimsuit; Best in Evening Gown. Proposed selection methods: national costume dedicated evaluation; congeniality peer voting; photogenic portrait evaluation; swimsuit and evening gown awards use selected event scores. Award selection rules are not locked and awards should generally be separate from elimination.

### Default edition format (confirmed event order)

1. Pre-pageant: all seven agreed activities.
2. Private closed-door interviews take place before the preliminary show.
3. Preliminary show: Swimsuit, Evening Gown, and National Costume. National Costume is award-only (Best National Costume); it must never contribute to main competition qualification or placements in the default format.
4. Coronation night: Top 20 Swimsuit → Top 10 Evening Gown → Top 5 Q&A → crowning (winner and four runners-up).
5. Post-pageant results and history.

Closed-door interview, preliminary swimsuit and preliminary evening gown contribute equally (exactly 1/3 each) to Top 20 qualification; compute their arithmetic mean without rounding weights to percentages. Default finale scoring resets at each new round: Top 20 Swimsuit determines Top 10; Top 10 Evening Gown determines Top 5; Top 5 Q&A determines all five final placements. Previous scores are retained for results and statistics, but are not part of the next round score. Tie-breaking and judge aggregation remain undecided. The default format does not disable other optional events or custom formats. See the defaultEditionFormat configuration in [game-rules.json](../data/game-rules.json).

## 8. Development plan

This first checkpoint adds the agreed rules and roster, and a dependency-free JavaScript baseline performance function. The underlying engine remains unfinished; no website or GitHub Pages activation yet.

Next:
1. Calibrate the experimental procedural competitive-attribute generator and statistical test harness. Confirm tier means, spreads and correlations, then build country-specific biographical datasets.
2. Implement and balance the four modifiers; avoid runaway momentum and cap-related ties.
3. Calibrate the experimental judge preferences and aggregation, then implement contestant performance variation, tie-breaking and configurable competition formats.
4. Build progression, awards, savings, and original user interface. Test end-to-end across formats, and publish when ready.
5. Maintain this document as decisions change; keep proposed values separate from approved configuration and write regression tests.

## 9. Open decisions checklist

- [ ] Exact generation distributions and tier sensitivity (emergent strengths are confirmed).
- [ ] Identity/flag/name data for Congo and Persia; country-specific generated name and hometown datasets.
- [ ] Opening Statement inclusion and weights; prepared versus impromptu statements.
- [ ] Dynamic modifier event updates, calibration of initial Popularity distribution, optional strength settings and calculation order (all four curves and initial-state approach confirmed).
- [ ] Judge scoring characteristics, number of judges, allowed discretion, aggregation and scoring floor/rounding.
- [ ] Judge aggregation, tie-breaking and remaining award mechanics (default event sequence, equal preliminary weighting, finale score reset and National Costume award-only status confirmed).
- [ ] Event frequency, changes in Composure/Popularity/Organizational Favor, visibility presets, saving/export, visual design.
