import { useGetBlockchainStateQuery } from '@chia-network/api-react';
import { FormatBytes, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosSpace from '../../farm/card/PosSpace';

export default function FullNodeEstimatedNetworkSpace() {
  const { data, isLoading, error } = useGetBlockchainStateQuery();
  const value = data?.space;
  const spaceV1 = data?.spaceV1;
  const spaceV2 = data?.spaceV2;

  return (
    <CardSimple
      loading={isLoading}
      valueColor="textPrimary"
      title={<Trans>Estimated Network Space</Trans>}
      tooltip={<Trans>Estimated sum of all the plotted disk space of all farmers in the network</Trans>}
      value={
        spaceV1 !== undefined && spaceV2 !== undefined ? (
          <PosSpace v1={spaceV1} v2={spaceV2} />
        ) : (
          value && <FormatBytes value={value} precision={3} />
        )
      }
      error={error}
    />
  );
}
