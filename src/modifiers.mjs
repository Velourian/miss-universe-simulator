// Confirmed tier-based Sash Factor lookup. Modifier application order and
// other modifier curves are unresolved; this does not apply scores.
export function sashFactorForTier(tier, rule) {
  if (!rule?.byTier || !Object.hasOwn(rule.byTier, tier)) throw new RangeError("Unknown sash tier: " + tier);
  const { ratingTenths, modifierBasisPoints } = rule.byTier[tier];
  if (!Number.isInteger(ratingTenths) || ratingTenths < 0 || ratingTenths > 100 ||
      !Number.isInteger(modifierBasisPoints)) throw new RangeError("Invalid sash rule");
  return {ratingTenths, modifierBasisPoints, modifierRate: modifierBasisPoints / 10000};
}

// Piecewise-linear confirmed Composure curve, applied to current rather than
// base composure. Rating arguments are exact stored integer tenths.
export function composureModifierRate(currentComposureTenths, modifierRules) {
  if (!Number.isInteger(currentComposureTenths) || currentComposureTenths < 0 ||
      currentComposureTenths > 100) throw new RangeError("Invalid current composure rating");
  const neutral = modifierRules?.neutralRatingTenths;
  const min = modifierRules?.composure?.minModifierBasisPoints;
  const max = modifierRules?.composure?.maxModifierBasisPoints;
  if (!Number.isInteger(neutral) || neutral <= 0 || neutral >= 100 ||
      !Number.isInteger(min) || min > 0 || !Number.isInteger(max) || max < 0) {
    throw new RangeError("Invalid composure curve");
  }
  const basisPoints = currentComposureTenths === neutral ? 0 :
    currentComposureTenths < neutral ? min * (neutral-currentComposureTenths)/neutral :
    max * (currentComposureTenths-neutral)/(100-neutral);
  return basisPoints / 10000;
}

// The two remaining dynamic ratings follow symmetric linear curves centered
// at the common neutral point. Curves are still separate from score application.
function symmetricModifierRate(ratingTenths, modifierRules, key) {
  if (!Number.isInteger(ratingTenths) || ratingTenths < 0 || ratingTenths > 100) {
    throw new RangeError("Invalid modifier rating");
  }
  const neutral = modifierRules?.neutralRatingTenths;
  const min = modifierRules?.[key]?.minModifierBasisPoints;
  const max = modifierRules?.[key]?.maxModifierBasisPoints;
  if (neutral !== 50 || !Number.isInteger(max) || max < 0 || min !== -max) {
    throw new RangeError("Invalid symmetric modifier curve: " + key);
  }
  return (ratingTenths - neutral) * max / neutral / 10000;
}

export function popularityModifierRate(ratingTenths, modifierRules) {
  return symmetricModifierRate(ratingTenths, modifierRules, "popularity");
}

export function organizationalFavorModifierRate(ratingTenths, modifierRules) {
  return symmetricModifierRate(ratingTenths, modifierRules, "organizationalFavor");
}
