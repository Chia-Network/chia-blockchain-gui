import type { PartialStats } from '@chia-network/api';
import {
  useGetPoolStateQuery,
  useGetPartialStatsOffsetQuery,
  useResetPartialStatsMutation,
} from '@chia-network/api-react';
import { Flex, getSemanticColors, StateIndicator, State, Tooltip, sectionTitleSx } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import { Box, Paper, Typography, CircularProgress, Button, useTheme } from '@mui/material';
import React, { type ReactNode } from 'react';

import getPartialsByPoolVersion from '../../util/getPartialsByPoolVersion';

function getIndicatorStyle(successColor: string, warningColor: string, errorColor: string) {
  return {
    marginTop: 1,
    '> div > div': {
      display: 'inline-flex',
    },
    '.cancel-icon': {
      g: {
        circle: {
          stroke: errorColor,
          fill: errorColor,
        },
      },
    },
    '.checkmark-icon': {
      g: {
        circle: {
          stroke: successColor,
          fill: successColor,
        },
        path: {
          stroke: successColor,
          fill: successColor,
        },
      },
    },
    '.reload-icon': {
      g: {
        circle: {
          stroke: warningColor,
          fill: warningColor,
        },
        path: {
          fill: warningColor,
        },
      },
    },
  };
}

type PartialKey = keyof PartialStats;

const PARTIAL_COLUMNS: { key: PartialKey; title: ReactNode; tooltip: ReactNode }[] = [
  {
    key: 'valid',
    title: <Trans>Valid Partials</Trans>,
    tooltip: <Trans>Partials successfully sent and acknowledged by pools</Trans>,
  },
  {
    key: 'stale',
    title: <Trans>Stale Partials</Trans>,
    tooltip: <Trans>Partials sent to pools but too late</Trans>,
  },
  {
    key: 'insufficient',
    title: <Trans>Insufficient partials</Trans>,
    tooltip: <Trans>Partials not good enough for difficulties for corresponding pools</Trans>,
  },
  {
    key: 'invalid',
    title: <Trans>Failed partials</Trans>,
    tooltip: <Trans>Partials sent to pools but received error responses</Trans>,
  },
  {
    key: 'missing',
    title: <Trans>Missing partials</Trans>,
    tooltip: (
      <Trans>
        Partials found but not sent to pools. This usually happens when a partial is found before connections to pools
        are established
      </Trans>
    ),
  },
];

// PlotNFT pools are pooling v1, PlotNFT2 pools are pooling v2
const POOL_VERSIONS = [
  { version: 1, title: <Trans>Pooling v1</Trans> },
  { version: 2, title: <Trans>Pooling v2</Trans> },
];

// Grid track of a partial column: track 1 holds the row labels, flexible gap tracks sit between the columns
function getGridColumn(columnIndex: number) {
  return 2 + columnIndex * 2;
}

type PartialsCellProps = {
  partialKey: PartialKey;
  value: number;
  total: number;
};

function PartialsCell(props: PartialsCellProps) {
  const { partialKey, value, total } = props;
  const rate = Math.floor((value / total) * 1000) / 10;

  if (partialKey === 'valid' && value === total) {
    return (
      <StateIndicator state={State.SUCCESS} indicator reversed>
        100% {value} / {total}
      </StateIndicator>
    );
  }

  if (partialKey !== 'valid' && value === 0) {
    return (
      <StateIndicator state={State.SUCCESS} indicator reversed>
        None {value} / {total}
      </StateIndicator>
    );
  }

  return (
    <StateIndicator state={State.WARNING} indicator reversed>
      {rate}% {value} / {total}
    </StateIndicator>
  );
}

export default React.memo(PoolingHealth);
function PoolingHealth() {
  const theme = useTheme();
  const semanticColors = getSemanticColors(theme.palette);
  const indicatorStyle = React.useMemo(
    () => getIndicatorStyle(semanticColors.success, semanticColors.warning, semanticColors.error),
    [semanticColors.error, semanticColors.success, semanticColors.warning],
  );
  const { data, isLoading } = useGetPoolStateQuery();
  const { data: partialStatsOffset, isLoading: isLoadingPartialStatsOffset } = useGetPartialStatsOffsetQuery();
  const [resetPartialStatsOffset] = useResetPartialStatsMutation();

  // Partials since the last reset, per pool version. null when the version has no pools.
  const partialsByPoolVersion = React.useMemo(() => {
    if (!data) {
      return undefined;
    }

    const offsets = isLoadingPartialStatsOffset ? undefined : partialStatsOffset?.byPool;
    return POOL_VERSIONS.map(({ version }) => getPartialsByPoolVersion(data, version, offsets));
  }, [data, isLoadingPartialStatsOffset, partialStatsOffset]);

  const onClickResetButton = React.useCallback(() => {
    resetPartialStatsOffset();
  }, [resetPartialStatsOffset]);

  return (
    <Box>
      <Typography variant="h5" sx={{ ...sectionTitleSx, marginBottom: 1 }}>
        <Trans>Pooling</Trans>
      </Typography>
      <Paper sx={{ padding: 2 }} variant="outlined">
        <Flex justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            <Trans>Pooling Health</Trans>
          </Typography>
          <Button onClick={onClickResetButton}>Reset</Button>
        </Flex>
        <Box
          sx={{
            ...indicatorStyle,
            display: 'grid',
            // Row labels, then the partial columns with flexible gaps between them, so the columns spread
            // to both edges like the former single row while the labels stay next to their values.
            // On narrow screens the gaps shrink first, then the auto columns wrap their titles.
            gridTemplateColumns: `max-content auto${' 1fr auto'.repeat(PARTIAL_COLUMNS.length - 1)}`,
            columnGap: 2,
            rowGap: 1,
            alignItems: 'center',
          }}
        >
          {PARTIAL_COLUMNS.map(({ key, title, tooltip }, columnIndex) => (
            <Tooltip key={key} title={tooltip}>
              <Typography variant="body2" sx={{ gridRow: 1, gridColumn: getGridColumn(columnIndex) }}>
                {title}
              </Typography>
            </Tooltip>
          ))}
          {POOL_VERSIONS.map(({ version, title }, index) => {
            const partials = partialsByPoolVersion?.[index];
            const gridRow = index + 2;

            return (
              <React.Fragment key={version}>
                <Typography variant="body2" sx={{ gridRow, gridColumn: 1 }}>
                  {title}
                </Typography>
                {isLoading || partialsByPoolVersion === undefined ? (
                  PARTIAL_COLUMNS.map(({ key }, columnIndex) => (
                    <Box key={key} sx={{ gridRow, gridColumn: getGridColumn(columnIndex) }}>
                      <CircularProgress color="secondary" size={14} />
                    </Box>
                  ))
                ) : !partials ? (
                  <Typography variant="body2" color="textSecondary" sx={{ gridRow, gridColumn: '2 / -1' }}>
                    <Trans>No pools</Trans>
                  </Typography>
                ) : (
                  PARTIAL_COLUMNS.map(({ key }, columnIndex) => (
                    <Box key={key} sx={{ gridRow, gridColumn: getGridColumn(columnIndex), whiteSpace: 'nowrap' }}>
                      {partials.total === 0 ? (
                        // A status icon would read as healthy, but there is nothing to judge yet
                        <Typography color="textSecondary">0</Typography>
                      ) : (
                        <PartialsCell partialKey={key} value={partials.values[key]} total={partials.total} />
                      )}
                    </Box>
                  ))
                )}
              </React.Fragment>
            );
          })}
        </Box>
      </Paper>
    </Box>
  );
}
