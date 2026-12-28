/**
 * Pascal's triangle keeping only odd and even: each number is the XOR of the two
 * above it. Both answers below come from the binary digits, with nothing stored.
 */
export const bit = (row: number, k: number): 0 | 1 => ((k & (row - k)) === 0 ? 1 : 0);

/** Whether flipping a number changes the one `down` rows below and `across` places over. */
export const reaches = (down: number, across: number) =>
  down >= 0 && across >= 0 && across <= down && (across & (down - across)) === 0;
