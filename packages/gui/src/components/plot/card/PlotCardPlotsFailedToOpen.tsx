import { useGetTotalHarvestersSummaryQuery } from '@chia-network/api-react';
import { FormatLargeNumber, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosCount from '../../farm/card/PosCount';

export default function PlotCardPlotsFailedToOpen() {
  const { failedToOpenFilenames, failedToOpenByVersion, initializedHarvesters, isLoading } =
    useGetTotalHarvestersSummaryQuery();

  return (
    <CardSimple
      title={<Trans>Plots Failed To Open</Trans>}
      value={
        failedToOpenByVersion ? (
          <PosCount v1={failedToOpenByVersion.v1} v2={failedToOpenByVersion.v2} />
        ) : (
          <FormatLargeNumber value={failedToOpenFilenames} />
        )
      }
      tooltip={<Trans>These plots are invalid, you might want to delete them.</Trans>}
      loading={isLoading || !initializedHarvesters}
    />
  );
}
