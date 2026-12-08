import getFarmingShares from './getFarmingShares';

// 4 phase-out epochs of 10 blocks, so v1 is cut off at block 1040
const constants = {
  hardFork2Height: 1000,
  epochBlocks: 10,
  plotV1PhaseOutEpochBits: 2,
};

const space = {
  spaceV1: 1000,
  spaceV2: 2000,
  plotSizeV1: 10,
  plotSizeV2: 40,
};

function shares(prevTransactionBlockHeight: number, overrides: Partial<typeof space> = {}) {
  return getFarmingShares({ constants, prevTransactionBlockHeight, ...space, ...overrides });
}

describe('getFarmingShares', () => {
  it('gives v2 no estimate before the fork', () => {
    const result = shares(500);

    expect(result.v1?.toNumber()).toBe(0.01);
    expect(result.v2).toBeNull();
    expect(result.combined.toNumber()).toBe(0.01);
    expect(result.v1Eligibility).toBe(1);
    expect(result.hardFork2Height).toBe(1000);
    expect(result.v1CutOffHeight).toBe(1040);
  });

  it('gives v2 no estimate at the fork height, where the node reports no v2 space yet', () => {
    const result = shares(1000);

    expect(result.v1?.toNumber()).toBe(0.01);
    expect(result.v2).toBeNull();
  });

  it('keeps every v1 proof eligible during the first epoch', () => {
    const result = shares(1009);

    expect(result.v1Eligibility).toBe(1);
    // progress 9/40: v1 pool wins 31/40 of blocks, v2 pool wins 9/40
    expect(result.v1?.toNumber()).toBe((10 * (31 / 40)) / 1000);
    expect(result.v2?.toNumber()).toBe((40 * (9 / 40)) / 2000);
    expect(result.combined.toNumber()).toBe(result.v1!.plus(result.v2!).toNumber());
  });

  it('drops v1 eligibility at the start of each epoch', () => {
    expect(shares(1010).v1Eligibility).toBe(0.75);
    expect(shares(1019).v1Eligibility).toBe(0.75);
    expect(shares(1020).v1Eligibility).toBe(0.5);
    expect(shares(1030).v1Eligibility).toBe(0.25);
    expect(shares(1039).v1Eligibility).toBe(0.25);
  });

  it('applies v1 eligibility to the v1 share', () => {
    const result = shares(1021);

    // progress 21/40, eligibility 1/2
    expect(result.v1?.toNumber()).toBe((10 * (19 / 40) * 0.5) / 1000);
  });

  it('gives v1 no estimate once v1 is cut off', () => {
    const result = shares(1040);

    expect(result.v1).toBeNull();
    expect(result.v1Eligibility).toBe(0);
    expect(result.v2?.toNumber()).toBe(40 / 2000);
    expect(result.combined.toNumber()).toBe(40 / 2000);
  });

  it('returns a zero share when the network reports no space for a plot type', () => {
    const result = shares(1010, { spaceV1: 0, spaceV2: 0 });

    expect(result.v1?.toNumber()).toBe(0);
    expect(result.v2?.toNumber()).toBe(0);
    expect(result.combined.toNumber()).toBe(0);
  });
});
