import sumByVersion from './sumByVersion';

type Harvester = { plotCountV1?: number; plotCountV2?: number };

function sumPlotCounts(harvesters: Harvester[] | undefined) {
  return sumByVersion(
    harvesters,
    (harvester) => harvester.plotCountV1,
    (harvester) => harvester.plotCountV2,
  );
}

describe('sumByVersion', () => {
  it('sums the v1 and v2 values over all harvesters', () => {
    const result = sumPlotCounts([
      { plotCountV1: 3, plotCountV2: 16 },
      { plotCountV1: 5, plotCountV2: 0 },
    ]);

    expect(result?.v1.toNumber()).toBe(8);
    expect(result?.v2.toNumber()).toBe(16);
  });

  it('keeps zero values instead of treating them as missing', () => {
    const result = sumPlotCounts([{ plotCountV1: 0, plotCountV2: 0 }]);

    expect(result?.v1.toNumber()).toBe(0);
    expect(result?.v2.toNumber()).toBe(0);
  });

  it('returns undefined when one harvester predates the v1/v2 split', () => {
    expect(sumPlotCounts([{ plotCountV1: 3, plotCountV2: 16 }, {}])).toBeUndefined();
  });

  it('returns undefined when only one of the pair is reported', () => {
    expect(sumPlotCounts([{ plotCountV1: 3 }])).toBeUndefined();
  });

  it('returns undefined without harvesters', () => {
    expect(sumPlotCounts([])).toBeUndefined();
    expect(sumPlotCounts(undefined)).toBeUndefined();
  });
});
