import { FormatLargeNumber, Flex } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import type BigNumber from 'bignumber.js';
import React from 'react';

type PosCountProps = {
  v1: number | BigNumber;
  v2: number | BigNumber;
};

// Counterpart of PosSpace for plot and file counts
export default function PosCount(props: PosCountProps) {
  const { v1, v2 } = props;

  return (
    <Flex flexDirection="column">
      <span>
        <Trans>
          <Box component="span" color="text.secondary">
            PoS v1:
          </Box>{' '}
          <FormatLargeNumber value={v1} />
        </Trans>
      </span>
      <span>
        <Trans>
          <Box component="span" color="text.secondary">
            PoS v2:
          </Box>{' '}
          <FormatLargeNumber value={v2} />
        </Trans>
      </span>
    </Flex>
  );
}
