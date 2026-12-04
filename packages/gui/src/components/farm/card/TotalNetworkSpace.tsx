import { useGetBlockchainStateQuery } from '@chia-network/api-react';
import { FormatBytes, CardSimple } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import React from 'react';

import PosSpace from './PosSpace';

export default React.memo(TotalNetworkSpace);
function TotalNetworkSpace() {
  const { data, isLoading, error } = useGetBlockchainStateQuery();
  const totalNetworkSpace = data?.space ?? 0;
  const spaceV1 = data?.spaceV1;
  const spaceV2 = data?.spaceV2;

  return (
    <CardSimple
      title={<Trans>Total Netspace</Trans>}
      value={
        spaceV1 !== undefined && spaceV2 !== undefined ? (
          <PosSpace v1={spaceV1} v2={spaceV2} />
        ) : (
          <FormatBytes value={totalNetworkSpace} precision={3} />
        )
      }
      loading={isLoading}
      tooltip={<Trans>Best estimate over last 24 hours</Trans>}
      error={error}
    />
  );
}
