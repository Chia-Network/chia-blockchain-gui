type NewFarmingInfo = {
  nodeId: string;
  challengeHash: string;
  signagePoint: string;
  timestamp: number;
  // v1 and v2 plots together. passedFilter == passedFilterV1 + passedFilterV2
  passedFilter: number;
  // v1 proofs only
  proofs: number;
  // Missing when the harvester or farmer predates the v1/v2 split (protocol 0.0.40)
  passedFilterV1?: number;
  passedFilterV2?: number;
  qualitiesV2?: number;
  totalPlots: number;
  lookupTime: number;
};

export default NewFarmingInfo;
