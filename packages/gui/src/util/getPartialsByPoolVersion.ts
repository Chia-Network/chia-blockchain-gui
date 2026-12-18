import type { PartialStats, PoolState } from '@chia-network/api';

export type PoolVersionPartials = {
  values: PartialStats;
  total: number;
};

// Partials since the last reset of the pools with the given pool protocol version
// (1 for PlotNFT, 2 for PlotNFT2). null when the version has no pools.
// Offsets are keyed by p2SingletonPuzzleHash. A pool without an offset was added after the reset.
export default function getPartialsByPoolVersion(
  pools: PoolState[],
  version: number,
  offsets: Record<string, PartialStats> = {},
): PoolVersionPartials | null {
  const versionPools = pools.filter((pool) => (pool.poolConfig.version ?? 1) === version);
  if (versionPools.length === 0) {
    return null;
  }

  const values: PartialStats = { valid: 0, stale: 0, invalid: 0, insufficient: 0, missing: 0 };
  versionPools.forEach((pool) => {
    const offset = offsets[pool.p2SingletonPuzzleHash];
    values.valid += pool.validPartialsSinceStart - (offset?.valid ?? 0);
    values.stale += pool.stalePartialsSinceStart - (offset?.stale ?? 0);
    values.invalid += pool.invalidPartialsSinceStart - (offset?.invalid ?? 0);
    values.insufficient += pool.insufficientPartialsSinceStart - (offset?.insufficient ?? 0);
    values.missing += pool.missingPartialsSinceStart - (offset?.missing ?? 0);
  });

  return {
    values,
    total: values.valid + values.stale + values.invalid + values.insufficient + values.missing,
  };
}
