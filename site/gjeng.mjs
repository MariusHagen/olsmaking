// Navnet på gjengen i smakerunden, og eierformen til tekstene på storskjermen og mobilene. Ingen tilgang til
// siden, så den testes for seg.
export const STANDARD_GJENG = "Gjengen";

// Norsk eierform: s på slutten, eller apostrof når navnet allerede slutter på s, x eller z.
const eierform = (navn) => (/[sxz]$/i.test(navn) ? `${navn}'` : `${navn}s`);

export function gjengen(navn) {
  const n = String(navn ?? "").trim();
  if (!n) return { navn: STANDARD_GJENG, eier: "Gjengens", eierIsetning: "gjengens", satt: false };
  const eier = eierform(n);
  return { navn: n, eier, eierIsetning: eier, satt: true };
}
