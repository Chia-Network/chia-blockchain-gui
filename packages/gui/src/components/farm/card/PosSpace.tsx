import { FormatBytes, Flex } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import BigNumber from 'bignumber.js';
import React from 'react';

type PosSpaceProps = {
  v1: number | BigNumber;
  v2: number | BigNumber;
  // v1 farming space is an effective size (shown as GiBe). v2 sizes are already actual sizes.
  v1EffectiveSize?: boolean;
};

// Zero is shown as "0 B" instead of "0.000 B"
function getPrecision(value: number | BigNumber) {
  return new BigNumber(value).isZero() ? 0 : 3;
}

export default function PosSpace(props: PosSpaceProps) {
  const { v1, v2, v1EffectiveSize = false } = props;

  return (
    <Flex flexDirection="column">
      <span>
        <Trans>
          <Box component="span" color="text.secondary">
            PoS v1:
          </Box>{' '}
          <FormatBytes value={v1} precision={getPrecision(v1)} effectiveSize={v1EffectiveSize} />
        </Trans>
      </span>
      <span>
        <Trans>
          <Box component="span" color="text.secondary">
            PoS v2:
          </Box>{' '}
          <FormatBytes value={v2} precision={getPrecision(v2)} />
        </Trans>
      </span>
    </Flex>
  );
}
