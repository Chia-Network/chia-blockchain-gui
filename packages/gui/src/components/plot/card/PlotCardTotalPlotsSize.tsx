import { useGetTotalHarvestersSummaryQuery } from '@chia-network/api-react';
import { FormatBytes, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosSpace from '../../farm/card/PosSpace';

export default function PlotCardTotalPlotsSize() {
  const { totalPlotSize, totalPlotSizeByVersion, initializedHarvesters, isLoading } =
    useGetTotalHarvestersSummaryQuery();

  return (
    <CardSimple
      title={<Trans>Total Plots Size</Trans>}
      value={
        totalPlotSizeByVersion ? (
          <PosSpace v1={totalPlotSizeByVersion.v1} v2={totalPlotSizeByVersion.v2} />
        ) : (
          <FormatBytes value={totalPlotSize} precision={3} />
        )
      }
      loading={isLoading || !initializedHarvesters}
    />
  );
}
