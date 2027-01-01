type Plot = {
  plotId: string;
  fileSize: number;
  filename: string;
  plotPublicKey: string;
  poolContractPuzzleHash: null | string;
  poolPublicKey: string;
  // k-size. null for v2 plot groups from farmers that predate protocol 0.0.40.
  size: number | null;
  timeModified: number;
  compressionLevel?: number;
};

export default Plot;
