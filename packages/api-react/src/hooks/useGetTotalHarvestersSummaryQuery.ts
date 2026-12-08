import BigNumber from 'bignumber.js';
import { useMemo } from 'react';

import { useGetHarvestersSummaryQuery } from '../services/farmer';

type VersionSplit = { v1: BigNumber; v2: BigNumber };

// Sums a v1/v2 pair over harvesters. undefined when a harvester predates the PoS v1/v2 split.
function sumByVersion<T>(
  harvesters: T[] | undefined,
  getV1: (harvester: T) => number | undefined,
  getV2: (harvester: T) => number | undefined,
): VersionSplit | undefined {
  if (!harvesters?.length) {
    return undefined;
  }

  let v1 = new BigNumber(0);
  let v2 = new BigNumber(0);
  for (const harvester of harvesters) {
    const harvesterV1 = getV1(harvester);
    const harvesterV2 = getV2(harvester);
    if (harvesterV1 === undefined || harvesterV2 === undefined) {
      return undefined;
    }
    v1 = v1.plus(harvesterV1);
    v2 = v2.plus(harvesterV2);
  }

  return { v1, v2 };
}

export default function useGetTotalHarvestersSummaryQuery() {
  const { data, isLoading, error } = useGetHarvestersSummaryQuery();

  const memoized = useMemo(() => {
    let duplicates = new BigNumber(0);
    let failedToOpenFilenames = new BigNumber(0);
    let noKeyFilenames = new BigNumber(0);
    let plots = new BigNumber(0);
    let plotsProcessed = new BigNumber(0);
    let totalPlotSize = new BigNumber(0);
    let totalEffectivePlotSize = new BigNumber(0);
    let totalEffectivePlotSizeV1: BigNumber | undefined = new BigNumber(0);
    let totalEffectivePlotSizeV2: BigNumber | undefined = new BigNumber(0);
    let plotFilesTotal = new BigNumber(0);
    let initialized = !!data?.length;
    let initializedHarvesters = 0;

    data?.forEach((harvester) => {
      duplicates = duplicates.plus(harvester.duplicates);
      failedToOpenFilenames = failedToOpenFilenames.plus(harvester.failedToOpenFilenames);
      noKeyFilenames = noKeyFilenames.plus(harvester.noKeyFilenames);
      totalPlotSize = totalPlotSize.plus(harvester.totalPlotSize);
      totalEffectivePlotSize = totalEffectivePlotSize.plus(harvester.totalEffectivePlotSize);
      if (harvester.totalEffectivePlotSizeV1 === undefined || harvester.totalEffectivePlotSizeV2 === undefined) {
        totalEffectivePlotSizeV1 = undefined;
        totalEffectivePlotSizeV2 = undefined;
      } else if (totalEffectivePlotSizeV1 && totalEffectivePlotSizeV2) {
        totalEffectivePlotSizeV1 = totalEffectivePlotSizeV1.plus(harvester.totalEffectivePlotSizeV1);
        totalEffectivePlotSizeV2 = totalEffectivePlotSizeV2.plus(harvester.totalEffectivePlotSizeV2);
      }
      plots = plots.plus(harvester.plots);

      if (harvester.syncing) {
        plotsProcessed = plotsProcessed.plus(harvester.syncing.plotFilesProcessed);
        plotFilesTotal = plotFilesTotal.plus(harvester.syncing.plotFilesTotal);

        if (harvester.syncing?.initial === true) {
          initialized = false;
        }
      }

      if (harvester?.syncing?.initial !== true) {
        initializedHarvesters += 1;
      }
    });

    return {
      duplicates,
      failedToOpenFilenames,
      noKeyFilenames,
      plots,
      plotsProcessed,
      totalPlotSize,
      totalEffectivePlotSize,
      totalEffectivePlotSizeV1,
      totalEffectivePlotSizeV2,
      plotFilesTotal,
      initialized,
      initializedHarvesters,
      plotCountByVersion: sumByVersion(
        data,
        (harvester) => harvester.plotCountV1,
        (harvester) => harvester.plotCountV2,
      ),
      totalPlotSizeByVersion: sumByVersion(
        data,
        (harvester) => harvester.totalPlotSizeV1,
        (harvester) => harvester.totalPlotSizeV2,
      ),
      failedToOpenByVersion: sumByVersion(
        data,
        (harvester) => harvester.failedToOpenFilenamesV1,
        (harvester) => harvester.failedToOpenFilenamesV2,
      ),
      noKeyByVersion: sumByVersion(
        data,
        (harvester) => harvester.noKeyFilenamesV1,
        (harvester) => harvester.noKeyFilenamesV2,
      ),
      duplicatesByVersion: sumByVersion(
        data,
        (harvester) => harvester.duplicatesV1,
        (harvester) => harvester.duplicatesV2,
      ),
    };
  }, [data]);

  return {
    isLoading,
    initialized: memoized.initialized,
    error,
    hasPlots: memoized.plots.gt(0),
    plots: memoized.plots,
    noKeyFilenames: memoized.noKeyFilenames,
    failedToOpenFilenames: memoized.failedToOpenFilenames,
    duplicates: memoized.duplicates,
    harvesters: data?.length ?? 0,
    plotsProcessed: memoized.plotsProcessed,
    totalPlotSize: memoized.totalPlotSize,
    totalEffectivePlotSize: memoized.totalEffectivePlotSize,
    totalEffectivePlotSizeV1: memoized.totalEffectivePlotSizeV1,
    totalEffectivePlotSizeV2: memoized.totalEffectivePlotSizeV2,
    plotFilesTotal: memoized.plotFilesTotal,
    initializedHarvesters: memoized.initializedHarvesters,
    plotCountByVersion: memoized.plotCountByVersion,
    totalPlotSizeByVersion: memoized.totalPlotSizeByVersion,
    failedToOpenByVersion: memoized.failedToOpenByVersion,
    noKeyByVersion: memoized.noKeyByVersion,
    duplicatesByVersion: memoized.duplicatesByVersion,
  };
}
