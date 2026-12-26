/** Crop economy and growth, shared by the browser farm and the room server.
 *
 *  Keeping seed price, sell price and growth multiplier in one dependency-free
 *  table means the prompt in the UI, the bag of seeds in `farm.ts`, and the
 *  crop timer on the server cannot drift apart after a rebalance. */

export interface CropData {
  label: string;
  seed: number;
  sell: number;
  /** Multiplier on the base growth time per stage. */
  growMul: number;
}

export const CROP_DATA: Record<string, CropData> = {
  tomat: { label: 'Tomat', seed: 40, sell: 112, growMul: 1 },
  labu: { label: 'Labu', seed: 64, sell: 176, growMul: 4 / 3 },
  terong: { label: 'Terong', seed: 52, sell: 136, growMul: 1 },
  jagung: { label: 'Jagung', seed: 32, sell: 88, growMul: 2 / 3 },
  cabai: { label: 'Cabai', seed: 28, sell: 76, growMul: 2 / 3 },
  kacangpanjang: { label: 'Kacang Panjang', seed: 48, sell: 132, growMul: 1 },
};

/** Base milliseconds per stage before the per-crop multiplier. Matches the
 *  server's original 100 seconds (one twelfth of a 20 minute day). */
export const BASE_STAGE_MS = 100_000;

export function cropStageMs(crop: string | null | undefined): number {
  const data = crop ? CROP_DATA[crop] : undefined;
  return Math.round(BASE_STAGE_MS * (data?.growMul ?? 1));
}

/** Version marker for the one-time migration from the old 12 plot layout. */
export const CROP_TABLE_VERSION = 2;
