import { useGetTotalHarvestersSummaryQuery } from '@chia-network/api-react';
import { FormatLargeNumber, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosCount from '../../farm/card/PosCount';

export default function PlotCardNotFound() {
  const { noKeyFilenames, noKeyFilenamesByVersion, initializedHarvesters, isLoading } =
    useGetTotalHarvestersSummaryQuery();

  return (
    <CardSimple
      title={<Trans>Plots With Missing Keys</Trans>}
      value={
        noKeyFilenamesByVersion ? (
          <PosCount v1={noKeyFilenamesByVersion.v1} v2={noKeyFilenamesByVersion.v2} />
        ) : (
          <FormatLargeNumber value={noKeyFilenames} />
        )
      }
      loading={isLoading || !initializedHarvesters}
    />
  );
}
