import { useGetTotalHarvestersSummaryQuery } from '@chia-network/api-react';
import { FormatLargeNumber, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosCount from '../../farm/card/PosCount';

export default function PlotCardTotalPlots() {
  const { plots, plotCountByVersion, initializedHarvesters, isLoading } = useGetTotalHarvestersSummaryQuery();

  return (
    <CardSimple
      title={<Trans>Total Plots</Trans>}
      value={
        plotCountByVersion ? (
          <PosCount v1={plotCountByVersion.v1} v2={plotCountByVersion.v2} />
        ) : (
          <FormatLargeNumber value={plots} />
        )
      }
      loading={isLoading || !initializedHarvesters}
    />
  );
}
