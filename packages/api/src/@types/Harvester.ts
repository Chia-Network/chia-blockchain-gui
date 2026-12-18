import type BigNumber from 'bignumber.js';

import type Plot from './Plot';
import Modify from './helpers/Modify';

type Connection = {
  host: string;
  nodeId: string;
  port: number;
};

type HarvesterSyncingStatus = {
  initial: boolean;
  plotFilesProcessed: number;
  plotFilesTotal: number;
};

export type CPUHarvesting = 1;
export type GPUHarvesting = 2;
export type HarvestingMode = CPUHarvesting | GPUHarvesting;

type HarvesterInfo = {
  connection: Connection;
  duplicates: string[];
  failedToOpenFilenames: string[];
  noKeyFilenames: string[];
  lastSyncTime?: BigNumber;
  syncing?: HarvesterSyncingStatus;
  totalPlotSize: number;
  totalEffectivePlotSize: number;
  // Missing when connected to a farmer that predates the PoS v1/v2 split
  totalEffectivePlotSizeV1?: number;
  totalEffectivePlotSizeV2?: number;
  // v1 and v2 parts of plotCount, totalPlotSize, failedToOpenFilenames, noKeyFilenames and duplicates.
  // A v2 plot group counts as its group size. Missing on farmers that predate the split.
  plotCountV1?: number;
  plotCountV2?: number;
  totalPlotSizeV1?: number;
  totalPlotSizeV2?: number;
  failedToOpenFilenamesV1?: string[];
  failedToOpenFilenamesV2?: string[];
  noKeyFilenamesV1?: string[];
  noKeyFilenamesV2?: string[];
  duplicatesV1?: string[];
  duplicatesV2?: string[];
  plots: Plot[];
  harvestingMode?: HarvestingMode;
};

export type HarvesterSummary = Modify<
  HarvesterInfo,
  {
    duplicates: number;
    failedToOpenFilenames: number;
    noKeyFilenames: number;
    plots: number;
    duplicatesV1?: number;
    duplicatesV2?: number;
    failedToOpenFilenamesV1?: number;
    failedToOpenFilenamesV2?: number;
    noKeyFilenamesV1?: number;
    noKeyFilenamesV2?: number;
  }
>;

export default HarvesterInfo;
