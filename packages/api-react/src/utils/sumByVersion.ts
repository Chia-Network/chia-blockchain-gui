import BigNumber from 'bignumber.js';

export type VersionSplit = { v1: BigNumber; v2: BigNumber };

// Sums a v1/v2 pair over harvesters. undefined when a harvester predates the PoS v1/v2 split.
export default function sumByVersion<T>(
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
