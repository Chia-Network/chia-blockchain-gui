import {
  useGetBlockchainStateQuery,
  useGetConsensusConstantsQuery,
  useGetTotalHarvestersSummaryQuery,
} from '@chia-network/api-react';
import {
  State,
  CardSimple,
  useCurrencyCode,
  mojoToChiaLocaleString,
  useLocale,
  sectionTitleSx,
} from '@chia-network/core';
import { Trans } from '@lingui/macro';
import { Grid, Typography, Box } from '@mui/material';
import BigNumber from 'bignumber.js';
import moment from 'moment';
import React, { useMemo } from 'react';

import FullNodeState from '../../../constants/FullNodeState';
import useFullNodeState from '../../../hooks/useFullNodeState';
import getFarmingShares from '../../../util/getFarmingShares';

import FarmCardNotAvailable from './FarmCardNotAvailable';
import FarmingRewardLines from './FarmingRewardLines';

const MOJO_PER_CHIA = 1_000_000_000_000;
const BLOCKS_PER_YEAR = 1_681_920; // 32 * 6 * 24 * 365
function getBlockRewardByHeight(height: number) {
  if (height === 0) {
    return 21_000_000 * MOJO_PER_CHIA;
  }
  if (height < 3 * BLOCKS_PER_YEAR) {
    return 2 * MOJO_PER_CHIA;
  }
  if (height < 6 * BLOCKS_PER_YEAR) {
    return 1 * MOJO_PER_CHIA;
  }
  if (height < 9 * BLOCKS_PER_YEAR) {
    return 0.5 * MOJO_PER_CHIA;
  }
  if (height < 12 * BLOCKS_PER_YEAR) {
    return 0.25 * MOJO_PER_CHIA;
  }

  return 0.125 * MOJO_PER_CHIA;
}

export default React.memo(FarmingRewardsCards);
function FarmingRewardsCards() {
  const { state: fullNodeState } = useFullNodeState();

  const { data, isLoading: isLoadingBlockchainState, error: errorBlockchainState } = useGetBlockchainStateQuery();
  const {
    totalEffectivePlotSize,
    totalEffectivePlotSizeV1,
    totalEffectivePlotSizeV2,
    isLoading: isLoadingTotalHarvesterSummary,
    error: errorLoadingPlots,
  } = useGetTotalHarvestersSummaryQuery();
  // Nodes without `get_constants` fail here and keep the combined-only estimates
  const { data: constants, isLoading: isLoadingConstants } = useGetConsensusConstantsQuery();
  const currencyCode = useCurrencyCode();
  const [locale] = useLocale();

  const isLoading = isLoadingBlockchainState || isLoadingTotalHarvesterSummary || isLoadingConstants;
  const error = errorBlockchainState || errorLoadingPlots;

  const totalNetworkSpace = useMemo(() => new BigNumber(data?.space ?? 0), [data]);

  const proportion = useMemo(() => {
    if (isLoading || totalNetworkSpace.isZero()) {
      return new BigNumber(0);
    }

    return totalEffectivePlotSize.div(totalNetworkSpace);
  }, [isLoading, totalEffectivePlotSize, totalNetworkSpace]);

  // null when the node or farmer predates the PoS v1/v2 split
  const shares = useMemo(() => {
    if (
      !constants ||
      !data?.peak ||
      data.peak.prevTransactionBlockHeight === null ||
      data.spaceV1 === undefined ||
      data.spaceV2 === undefined ||
      totalEffectivePlotSizeV1 === undefined ||
      totalEffectivePlotSizeV2 === undefined
    ) {
      return null;
    }

    return getFarmingShares({
      constants,
      prevTransactionBlockHeight: data.peak.prevTransactionBlockHeight,
      spaceV1: data.spaceV1,
      spaceV2: data.spaceV2,
      plotSizeV1: totalEffectivePlotSizeV1,
      plotSizeV2: totalEffectivePlotSizeV2,
    });
  }, [constants, data, totalEffectivePlotSizeV1, totalEffectivePlotSizeV2]);

  const combinedShare = shares?.combined ?? proportion;

  const blockReward = data?.peak ? getBlockRewardByHeight(data.peak.height) : 0;

  const formatTimeToWin = React.useCallback(
    (share: BigNumber) => {
      if (share.isZero() || !data) {
        return <Trans>Never</Trans>;
      }

      return moment.duration({ seconds: new BigNumber(data.averageBlockTime).div(share).toNumber() }).humanize();
    },
    [data],
  );

  const getMojos = React.useCallback(
    (share: BigNumber | null, seconds: number) =>
      data && share?.gt(0)
        ? share.multipliedBy(seconds).div(data.averageBlockTime).multipliedBy(blockReward).dp(0)
        : new BigNumber(0),
    [data, blockReward],
  );

  const formatMojos = React.useCallback(
    (mojos: BigNumber) => (
      <>
        {mojoToChiaLocaleString(mojos, locale)}
        &nbsp;
        {currencyCode}
      </>
    ),
    [locale, currencyCode],
  );

  const expectedTimeToWinSeconds = React.useMemo(() => {
    if (fullNodeState !== FullNodeState.SYNCED || !data) {
      return null;
    }

    return !combinedShare.isZero() ? new BigNumber(data.averageBlockTime).div(combinedShare) : new BigNumber(0);
  }, [combinedShare, data, fullNodeState]);

  const expectedTimeToWinCard = React.useMemo(() => {
    if (fullNodeState !== FullNodeState.SYNCED || !expectedTimeToWinSeconds) {
      const state = fullNodeState === FullNodeState.SYNCHING ? State.WARNING : undefined;

      return <FarmCardNotAvailable title={<Trans>Estimated Time to Win</Trans>} state={state} />;
    }

    const minutes = expectedTimeToWinSeconds.div(60);
    const expectedTimeToWinHumanized = moment
      .duration({
        minutes: minutes.toNumber(),
      })
      .humanize();

    return (
      <CardSimple
        title={<Trans>Estimated Time to Win</Trans>}
        value={
          shares ? (
            <FarmingRewardLines
              shares={shares}
              format={formatTimeToWin}
              totalLabel={<Trans>Combined:</Trans>}
              total={formatTimeToWin(shares.combined)}
            />
          ) : (
            `${expectedTimeToWinHumanized}`
          )
        }
        tooltip={
          <Trans>
            You have {combinedShare.multipliedBy(100).toNumber().toFixed(4)}% of the space on the network, so farming a
            block will take {expectedTimeToWinHumanized} in expectation. Actual results may take 3 to 4 times longer
            than this estimate.
          </Trans>
        }
        loading={isLoading}
        error={error}
      />
    );
  }, [shares, combinedShare, expectedTimeToWinSeconds, fullNodeState, isLoading, error, formatTimeToWin]);

  const estimatedDailyXCHCard = React.useMemo(() => {
    if (fullNodeState !== FullNodeState.SYNCED || !expectedTimeToWinSeconds || !data) {
      const state = fullNodeState === FullNodeState.SYNCHING ? State.WARNING : undefined;

      return <FarmCardNotAvailable title={<Trans>Estimated daily XCH</Trans>} state={state} />;
    }

    const estimatedDailyXCH = new BigNumber(86_400)
      .div(expectedTimeToWinSeconds)
      .multipliedBy(getBlockRewardByHeight(data.peak.height))
      .dp(0);

    return (
      <CardSimple
        title={<Trans>Estimated daily XCH</Trans>}
        value={
          shares ? (
            <FarmingRewardLines
              shares={shares}
              format={(share) => formatMojos(getMojos(share, 86_400))}
              totalLabel={<Trans>Total:</Trans>}
              total={formatMojos(getMojos(shares.v1, 86_400).plus(getMojos(shares.v2, 86_400)))}
            />
          ) : (
            <>
              {mojoToChiaLocaleString(estimatedDailyXCH, locale)}
              &nbsp;
              {currencyCode}
            </>
          )
        }
        loading={isLoading}
        error={error}
      />
    );
  }, [
    data,
    shares,
    expectedTimeToWinSeconds,
    fullNodeState,
    isLoading,
    error,
    currencyCode,
    locale,
    getMojos,
    formatMojos,
  ]);

  const estimatedMonthlyXCHCard = React.useMemo(() => {
    if (fullNodeState !== FullNodeState.SYNCED || !expectedTimeToWinSeconds || !data) {
      const state = fullNodeState === FullNodeState.SYNCHING ? State.WARNING : undefined;

      return <FarmCardNotAvailable title={<Trans>Estimated monthly XCH</Trans>} state={state} />;
    }

    const estimatedMonthlyXCH = new BigNumber(86_400 * 31)
      .div(expectedTimeToWinSeconds)
      .multipliedBy(getBlockRewardByHeight(data.peak.height))
      .dp(0);

    return (
      <CardSimple
        title={<Trans>Estimated monthly XCH</Trans>}
        value={
          shares ? (
            <FarmingRewardLines
              shares={shares}
              format={(share) => formatMojos(getMojos(share, 86_400 * 31))}
              totalLabel={<Trans>Total:</Trans>}
              total={formatMojos(getMojos(shares.v1, 86_400 * 31).plus(getMojos(shares.v2, 86_400 * 31)))}
            />
          ) : (
            <>
              {mojoToChiaLocaleString(estimatedMonthlyXCH, locale)}
              &nbsp;
              {currencyCode}
            </>
          )
        }
        loading={isLoading}
        error={error}
      />
    );
  }, [
    data,
    shares,
    expectedTimeToWinSeconds,
    fullNodeState,
    isLoading,
    error,
    currencyCode,
    locale,
    getMojos,
    formatMojos,
  ]);

  return (
    <Box>
      <Typography variant="h5" sx={{ ...sectionTitleSx, marginBottom: 1 }}>
        <Trans>Farming Rewards</Trans>
      </Typography>
      <Grid spacing={2} alignItems="stretch" container>
        <Grid xs={12} sm={6} md={4} item>
          {expectedTimeToWinCard}
        </Grid>
        <Grid xs={12} sm={6} md={4} item>
          {estimatedDailyXCHCard}
        </Grid>
        <Grid xs={12} sm={6} md={4} item>
          {estimatedMonthlyXCHCard}
        </Grid>
      </Grid>
    </Box>
  );
}
