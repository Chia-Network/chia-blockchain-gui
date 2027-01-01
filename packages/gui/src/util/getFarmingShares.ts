import type { ConsensusConstants } from '@chia-network/api';
import BigNumber from 'bignumber.js';

type FarmingSharesArgs = {
  constants: ConsensusConstants;
  // prev_transaction_block_height of the peak, the height the node uses for its netspace split
  prevTransactionBlockHeight: number;
  spaceV1: BigNumber.Value;
  spaceV2: BigNumber.Value;
  plotSizeV1: BigNumber.Value;
  plotSizeV2: BigNumber.Value;
};

export type FarmingShares = {
  // Expected fraction of blocks won by each plot type. null means the plot type can't win at this height.
  v1: BigNumber | null;
  v2: BigNumber | null;
  combined: BigNumber;
  // Fraction of v1 proofs still eligible during the phase-out. Steps down once per epoch.
  v1Eligibility: number;
  hardFork2Height: number;
  v1CutOffHeight: number;
};

function share(plotSize: BigNumber.Value, poolSpace: BigNumber.Value, poolShare: number) {
  const space = new BigNumber(poolSpace);
  if (space.isZero()) {
    return new BigNumber(0);
  }

  return new BigNumber(plotSize).multipliedBy(poolShare).div(space);
}

// Mirrors the full node: `is_v1_phased_out` for v1 eligibility and `get_network_space`
// for the v1/v2 split, where the node approximates v2's share of blocks by the phase-out progress.
export default function getFarmingShares(args: FarmingSharesArgs): FarmingShares {
  const { constants, prevTransactionBlockHeight: height, spaceV1, spaceV2, plotSizeV1, plotSizeV2 } = args;
  const { hardFork2Height, epochBlocks, plotV1PhaseOutEpochBits } = constants;

  const phaseOutEpochs = 2 ** plotV1PhaseOutEpochBits;
  const v1CutOffHeight = hardFork2Height + phaseOutEpochs * epochBlocks;

  const progress =
    height > hardFork2Height ? Math.min(1, (height - hardFork2Height) / (v1CutOffHeight - hardFork2Height)) : 0;

  let v1Eligibility = 1;
  if (height >= hardFork2Height) {
    const epochCounter = Math.ceil((v1CutOffHeight - height) / epochBlocks);
    v1Eligibility = Math.max(0, epochCounter) / phaseOutEpochs;
  }

  // spaceV1 holds the eligible v1 space, so each eligible v1 byte wins (1 - progress) / spaceV1 of the blocks
  const v1 = v1Eligibility > 0 ? share(plotSizeV1, spaceV1, (1 - progress) * v1Eligibility) : null;
  // The node reports no v2 space until the block after the fork, so v2 has no estimate before that
  const v2 = progress > 0 ? share(plotSizeV2, spaceV2, progress) : null;

  return {
    v1,
    v2,
    combined: (v1 ?? new BigNumber(0)).plus(v2 ?? 0),
    v1Eligibility,
    hardFork2Height,
    v1CutOffHeight,
  };
}
