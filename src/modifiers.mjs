// Confirmed tier-based Sash Factor lookup. Modifier application order and
// other modifier curves are unresolved; this does not apply scores.
export function sashFactorForTier(tier, rule) {
  if (!rule?.byTier || !Object.hasOwn(rule.byTier, tier)) throw new RangeError("Unknown sash tier: " + tier);
  const { ratingTenths, modifierBasisPoints } = rule.byTier[tier];
  if (!Number.isInteger(ratingTenths) || ratingTenths < 0 || ratingTenths > 100 ||
      !Number.isInteger(modifierBasisPoints)) throw new RangeError("Invalid sash rule");
  return {ratingTenths, modifierBasisPoints, modifierRate: modifierBasisPoints / 10000};
}
