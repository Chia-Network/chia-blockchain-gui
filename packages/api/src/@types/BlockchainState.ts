type MempoolMinFees = {
  cost5000000: number;
};
type Peak = {
  challengeBlockInfoHash: string;
  challengeVdfOutput: ChallengeVdfOutputOrInfusedChallengeVdfOutput;
  deficit: number;
  farmerPuzzleHash: string;
  fees: number | null;
  finishedChallengeSlotHashes: string | null;
  finishedInfusedChallengeSlotHashes: string | null;
  finishedRewardSlotHashes: string | null;
  headerHash: string;
  height: number;
  infusedChallengeVdfOutput: ChallengeVdfOutputOrInfusedChallengeVdfOutput;
  overflow: boolean;
  poolPuzzleHash: string;
  prevHash: string;
  prevTransactionBlockHash: string;
  prevTransactionBlockHeight: number | null;
  requiredIters: number;
  rewardClaimsIncorporated: RewardClaimsIncorporatedEntity[] | null;
  rewardInfusionNewChallenge: string;
  signagePointIndex: number;
  subEpochSummaryIncluded: string | null;
  subSlotIters: number;
  timestamp: number | null;
  totalIters: number;
  weight: number;
};
type ChallengeVdfOutputOrInfusedChallengeVdfOutput = {
  data: string;
};
type RewardClaimsIncorporatedEntity = {
  amount: number;
  parentCoinInfo: string;
  puzzleHash: string;
};
type Sync = {
  syncMode: boolean;
  syncProgressHeight: number;
  syncTipHeight: number;
  synced: boolean;
};

type BlockchainState = {
  blockMaxCost: number;
  difficulty: number;
  genesisChallengeInitialized: boolean;
  mempoolCost: number;
  mempoolFees: number;
  mempoolMaxTotalCost: number;
  mempoolMinFees: MempoolMinFees;
  mempoolSize: number;
  nodeId: string;
  peak: Peak | null; // Until FullNode is initialized, `peak` is `None(null)`
  space: number;
  // Missing when connected to a node that predates the PoS v1/v2 split
  spaceV1?: number;
  spaceV2?: number;
  averageBlockTime: number;
  subSlotIters: number;
  sync: Sync;
};
export default BlockchainState;
