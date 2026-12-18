import { Flex, TooltipIcon } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import type BigNumber from 'bignumber.js';
import React, { type ReactNode } from 'react';

import type { FarmingShares } from '../../../util/getFarmingShares';

type FarmingRewardLinesProps = {
  shares: FarmingShares;
  format: (share: BigNumber) => ReactNode;
  // "Combined" for times, "Total" for amounts
  totalLabel: ReactNode;
  total: ReactNode;
};

export default function FarmingRewardLines(props: FarmingRewardLinesProps) {
  const { shares, format, totalLabel, total } = props;
  const { v1, v2, hardFork2Height, v1CutOffHeight } = shares;
  const v1EligiblePercent = Math.round(shares.v1Eligibility * 100);
  const isV1PhasingOut = v1 !== null && shares.v1Eligibility < 1;

  return (
    <Flex flexDirection="column">
      <Flex alignItems="center" gap={0.5}>
        <span>
          <Box component="span" color="text.secondary">
            <Trans>PoS v1:</Trans>
          </Box>{' '}
          {v1 === null ? <Trans>N/A</Trans> : format(v1)}
        </span>
        {v1 === null && (
          <TooltipIcon>
            <Trans>PoS v1 plots stopped being eligible to win at block {v1CutOffHeight}.</Trans>
          </TooltipIcon>
        )}
        {isV1PhasingOut && (
          <TooltipIcon>
            <Trans>
              PoS v1 plots are being phased out. {v1EligiblePercent}% of v1 proofs are still eligible to win. This drops
              at the end of every epoch until block {v1CutOffHeight}.
            </Trans>
          </TooltipIcon>
        )}
      </Flex>
      <Flex alignItems="center" gap={0.5}>
        <span>
          <Box component="span" color="text.secondary">
            <Trans>PoS v2:</Trans>
          </Box>{' '}
          {v2 === null ? <Trans>N/A</Trans> : format(v2)}
        </span>
        {v2 === null && (
          <TooltipIcon>
            <Trans>PoS v2 plots won't be eligible to win until the hard fork at block {hardFork2Height}.</Trans>
          </TooltipIcon>
        )}
      </Flex>
      <span>
        <Box component="span" color="text.secondary">
          {totalLabel}
        </Box>{' '}
        {total}
      </span>
    </Flex>
  );
}
