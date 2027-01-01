// Subset of the full node `get_constants` response. Only fields read by the GUI are typed.
type ConsensusConstants = {
  epochBlocks: number;
  hardFork2Height: number;
  plotV1PhaseOutEpochBits: number;
};

export default ConsensusConstants;
