import { useGetTotalHarvestersSummaryQuery } from '@chia-network/api-react';
import { FormatLargeNumber, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosCount from '../../farm/card/PosCount';

export default function PlotCardPlotsFailedToOpen() {
  const { failedToOpenFilenames, failedToOpenFilenamesByVersion, initializedHarvesters, isLoading } =
    useGetTotalHarvestersSummaryQuery();

  return (
    <CardSimple
      title={<Trans>Plots Failed To Open</Trans>}
      value={
        failedToOpenFilenamesByVersion ? (
          <PosCount v1={failedToOpenFilenamesByVersion.v1} v2={failedToOpenFilenamesByVersion.v2} />
        ) : (
          <FormatLargeNumber value={failedToOpenFilenames} />
        )
      }
      tooltip={<Trans>These plots are invalid, you might want to delete them.</Trans>}
      loading={isLoading || !initializedHarvesters}
    />
  );
}
