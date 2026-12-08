import { useGetTotalHarvestersSummaryQuery } from '@chia-network/api-react';
import { FormatLargeNumber, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosCount from '../../farm/card/PosCount';

export default function PlotCardNotFound() {
  const { noKeyFilenames, noKeyByVersion, initializedHarvesters, isLoading } = useGetTotalHarvestersSummaryQuery();

  return (
    <CardSimple
      title={<Trans>Plots With Missing Keys</Trans>}
      value={
        noKeyByVersion ? (
          <PosCount v1={noKeyByVersion.v1} v2={noKeyByVersion.v2} />
        ) : (
          <FormatLargeNumber value={noKeyFilenames} />
        )
      }
      loading={isLoading || !initializedHarvesters}
    />
  );
}
