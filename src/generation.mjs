// Experimental competitive profile generation. No biographies, judge effects,
// sash rating, popularity or organizational favor are initialized here.
const ATTRIBUTES = [
  "runway", "stagePresence", "fitness", "dynamism", "elegance",
  "communication", "substance", "authenticity", "quickThinking",
  "wardrobeStyling", "composure"
];

export function seededRandom(seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new RangeError("Seed must be an unsigned 32-bit integer");
  }
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let n = Math.imul(state ^ (state >>> 15), state | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v) => Math.max(0, Math.min(100, v));
function gaussian(random, mean = 0, sd = 1) {
  // Use 1 - random() to avoid log(0) with a random source in [0, 1).
  const u = 1 - random(), v = random();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function distribution(spec, label) {
  if (!spec || !Number.isFinite(spec.mean) || spec.mean < 0 || spec.mean > 100 ||
      !Number.isFinite(spec.sd) || spec.sd < 0) {
    throw new RangeError("Invalid distribution: " + label);
  }
  return spec;
}

export function generateCompetitiveProfile(tier, settings, random = Math.random) {
  if (typeof random !== "function") throw new TypeError("Expected a random function");
  const spec = settings?.preparationByTier && Object.hasOwn(settings.preparationByTier, tier)
    ? settings.preparationByTier[tier] : null;
  if (!spec) throw new RangeError("Unknown delegation tier: " + tier);
  const potentialSpec = distribution(settings.potential, "potential");
  const prepSpec = distribution(spec, "preparation");
  for (const field of ["specialtySD", "individualVariationSD"]) {
    if (!Number.isFinite(settings[field]) || settings[field] < 0) {
      throw new RangeError("Invalid " + field);
    }
  }

  // All tiers draw individual potential from the same distribution.
  // Only preparation has a tier-specific distribution.
  const potential = clamp(gaussian(random, potentialSpec.mean, potentialSpec.sd));
  const preparation = clamp(gaussian(random, prepSpec.mean, prepSpec.sd));
  const domains = {
    stage: gaussian(random, 0, settings.specialtySD),
    speaking: gaussian(random, 0, settings.specialtySD),
    none: 0
  };
  const attributes = {};
  for (const key of ATTRIBUTES) {
    const rule = settings.attributes?.[key];
    const sensitivity = settings.preparationSensitivity?.[rule?.sensitivity];
    if (!rule || !Object.hasOwn(domains, rule.domain) ||
        !Number.isFinite(sensitivity) || sensitivity < 0 || sensitivity > 1) {
      throw new RangeError("Invalid generation rule: " + key);
    }
    const baseline = (1 - sensitivity) * potential + sensitivity * preparation;
    const variation = gaussian(random, 0, settings.individualVariationSD);
    attributes[key] = Math.round(clamp(baseline + domains[rule.domain] + variation));
  }
  // These latent values are diagnostics, not new permanent contestant attributes.
  return { tier, attributes, diagnostics: { potential, preparation } };
}
