import type { PoolState } from '@chia-network/api';

import getPartialsByPoolVersion from './getPartialsByPoolVersion';

function pool(
  p2SingletonPuzzleHash: string,
  version: number | undefined,
  partials: { valid: number; stale: number; invalid: number; insufficient: number; missing: number },
): PoolState {
  return {
    authenticationTokenTimeout: null,
    currentDifficulty: 1,
    currentPoints: 0,
    nextFarmerUpdate: 0,
    nextPoolInfoUpdate: 0,
    p2SingletonPuzzleHash,
    plotCount: 10,
    pointsAcknowledged24H: [],
    pointsAcknowledgedSinceStart: 0,
    pointsFound24H: [],
    pointsFoundSinceStart: 0,
    poolConfig: {
      launcherId: `launcher-${p2SingletonPuzzleHash}`,
      ownerPublicKey: 'owner',
      p2SingletonPuzzleHash,
      payoutInstructions: 'payout',
      poolUrl: 'https://pool.example',
      targetPuzzleHash: 'target',
      ...(version === undefined ? {} : { version }),
    },
    poolErrors24H: [],
    validPartialsSinceStart: partials.valid,
    validPartials24h: [],
    invalidPartialsSinceStart: partials.invalid,
    invalidPartials24h: [],
    insufficientPartialsSinceStart: partials.insufficient,
    insufficientPartials24h: [],
    stalePartialsSinceStart: partials.stale,
    stalePartials24h: [],
    missingPartialsSinceStart: partials.missing,
    missingPartials24h: [],
  };
}

describe('getPartialsByPoolVersion', () => {
  const v1Pool = pool('aa', 1, { valid: 10, stale: 1, invalid: 2, insufficient: 3, missing: 4 });
  const v2Pool = pool('bb', 2, { valid: 20, stale: 2, invalid: 0, insufficient: 1, missing: 0 });

  it('sums only the pools of the requested version', () => {
    expect(getPartialsByPoolVersion([v1Pool, v2Pool], 1)).toEqual({
      values: { valid: 10, stale: 1, invalid: 2, insufficient: 3, missing: 4 },
      total: 20,
    });
    expect(getPartialsByPoolVersion([v1Pool, v2Pool], 2)).toEqual({
      values: { valid: 20, stale: 2, invalid: 0, insufficient: 1, missing: 0 },
      total: 23,
    });
  });

  it('treats pools without a version as v1', () => {
    const legacyPool = pool('cc', undefined, { valid: 5, stale: 0, invalid: 0, insufficient: 0, missing: 0 });

    expect(getPartialsByPoolVersion([v1Pool, legacyPool], 1)?.values.valid).toBe(15);
    expect(getPartialsByPoolVersion([legacyPool], 2)).toBeNull();
  });

  it('returns null when the version has no pools', () => {
    expect(getPartialsByPoolVersion([v1Pool], 2)).toBeNull();
    expect(getPartialsByPoolVersion([], 1)).toBeNull();
  });

  it('subtracts the offset of each pool', () => {
    const offsets = {
      aa: { valid: 4, stale: 1, invalid: 0, insufficient: 1, missing: 2 },
      bb: { valid: 20, stale: 2, invalid: 0, insufficient: 1, missing: 0 },
    };

    expect(getPartialsByPoolVersion([v1Pool, v2Pool], 1, offsets)).toEqual({
      values: { valid: 6, stale: 0, invalid: 2, insufficient: 2, missing: 2 },
      total: 12,
    });
    expect(getPartialsByPoolVersion([v1Pool, v2Pool], 2, offsets)?.total).toBe(0);
  });

  it('counts a pool added after the reset from zero', () => {
    const offsets = { aa: { valid: 10, stale: 1, invalid: 2, insufficient: 3, missing: 4 } };
    const newPool = pool('dd', 1, { valid: 3, stale: 0, invalid: 0, insufficient: 0, missing: 0 });

    expect(getPartialsByPoolVersion([v1Pool, newPool], 1, offsets)).toEqual({
      values: { valid: 3, stale: 0, invalid: 0, insufficient: 0, missing: 0 },
      total: 3,
    });
  });

  it('ignores the offset of a pool removed after the reset', () => {
    const offsets = { removed: { valid: 50, stale: 5, invalid: 5, insufficient: 5, missing: 5 } };

    expect(getPartialsByPoolVersion([v1Pool], 1, offsets)?.total).toBe(20);
  });
});
