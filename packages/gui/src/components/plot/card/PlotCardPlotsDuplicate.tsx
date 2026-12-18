import { useGetTotalHarvestersSummaryQuery } from '@chia-network/api-react';
import { FormatLargeNumber, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosCount from '../../farm/card/PosCount';

export default function PlotCardPlotsDuplicate() {
  const { duplicates, duplicatesByVersion, initializedHarvesters, isLoading } = useGetTotalHarvestersSummaryQuery();

  return (
    <CardSimple
      title={<Trans>Duplicate Plots</Trans>}
      value={
        duplicatesByVersion ? (
          <PosCount v1={duplicatesByVersion.v1} v2={duplicatesByVersion.v2} />
        ) : (
          <FormatLargeNumber value={duplicates} />
        )
      }
      loading={isLoading || !initializedHarvesters}
    />
  );
}
