// Pure baseline calculation only. Modifier and judge variation rules are pending.
export function baselinePerformance(ratings,weights) {
  if (!ratings || typeof ratings !== "object" || !weights || typeof weights !== "object") throw new TypeError("Expected ratings and weights objects");
  const criteria=Object.entries(weights);
  if (criteria.length===0) throw new RangeError("At least one criterion is required");
  let total=0,weighted=0;
  for (const [key,weight] of criteria) {
    if (!Number.isFinite(weight)||weight<0||weight>100) throw new RangeError(`Invalid weight for ${key}`);
    if (weight===0) continue;
    if (!Object.hasOwn(ratings,key)) throw new Error(`Missing rating: ${key}`);
    const value=ratings[key];
    if (!Number.isFinite(value)||value<0||value>100) throw new RangeError(`Invalid rating for ${key}`);
    total+=weight;
    weighted+=value*weight;
  }
  if (Math.abs(total-100)>1e-8) throw new RangeError("Weights must sum to 100");
  return weighted/100;
}
