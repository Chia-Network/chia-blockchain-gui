import { useGetTotalHarvestersSummaryQuery } from '@chia-network/api-react';
import { FormatBytes, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosSpace from './PosSpace';

export default React.memo(TotalSizeOfPlots);
function TotalSizeOfPlots() {
  const { totalEffectivePlotSize, totalEffectivePlotSizeV1, totalEffectivePlotSizeV2, isLoading } =
    useGetTotalHarvestersSummaryQuery();

  return (
    <CardSimple
      title={<Trans>Farming Space</Trans>}
      value={
        totalEffectivePlotSizeV1 && totalEffectivePlotSizeV2 ? (
          <PosSpace v1={totalEffectivePlotSizeV1} v2={totalEffectivePlotSizeV2} v1EffectiveSize />
        ) : (
          <FormatBytes value={totalEffectivePlotSize} precision={3} effectiveSize />
        )
      }
      loading={isLoading}
    />
  );
}
