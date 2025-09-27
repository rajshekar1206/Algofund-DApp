export function formatAlgos(n: number, maxFraction = 2) {
  return `${n.toLocaleString(undefined, { maximumFractionDigits: maxFraction })} ALGOs`;
}
