import type { NewFarmingInfo } from '@chia-network/api';
import { useGetNewFarmingInfoQuery } from '@chia-network/api-react';
import { Link, Table, Card, Flex } from '@chia-network/core';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import moment from 'moment';
import React, { type ReactNode } from 'react';

import type { Row } from '../core/components/Table/Table';
// import usePlots from '../../hooks/usePlots';

const challengeCol = {
  minWidth: '200px',
  field: 'challengeHash',
  tooltip: true,
  title: <Trans>Challenge</Trans>,
};

const dateCol = {
  field(row: Row) {
    return moment(row.timestamp * 1000).format('LLL');
  },
  title: <Trans>Date</Trans>,
};

// Used when a harvester or the farmer predates the v1/v2 split
const combinedCols = [
  challengeCol,
  {
    field(row: Row) {
      return `${row.passedFilter} / ${row.totalPlots}`;
    },
    title: <Trans>Plots Passed Filter</Trans>,
  },
  {
    field: 'proofs',
    title: <Trans>Proofs Found</Trans>,
  },
  dateCol,
];

function VersionTitle(props: { title: ReactNode; version: ReactNode }) {
  const { title, version } = props;

  return (
    <Flex flexDirection="column">
      {title}
      <Box component="span" color="text.secondary">
        {version}
      </Box>
    </Flex>
  );
}

const splitCols = [
  challengeCol,
  {
    field: 'passedFilterV1',
    title: <VersionTitle title={<Trans>Plots Passed Filter</Trans>} version={<Trans>PoS v1</Trans>} />,
  },
  {
    field: 'passedFilterV2',
    title: <VersionTitle title={<Trans>Plots Passed Filter</Trans>} version={<Trans>PoS v2</Trans>} />,
  },
  {
    field: 'proofs',
    title: <VersionTitle title={<Trans>Proofs Found</Trans>} version={<Trans>PoS v1</Trans>} />,
  },
  {
    field: 'qualitiesV2',
    title: <VersionTitle title={<Trans>Qualities Found</Trans>} version={<Trans>PoS v2</Trans>} />,
  },
  dateCol,
];

function hasVersionSplit(farmingInfo: NewFarmingInfo) {
  return (
    farmingInfo.passedFilterV1 !== undefined &&
    farmingInfo.passedFilterV2 !== undefined &&
    farmingInfo.qualitiesV2 !== undefined
  );
}

export default function FarmLastAttemptedProof() {
  // const { size } = usePlots();

  const { data, isLoading } = useGetNewFarmingInfoQuery();

  const reducedLastAttemptedProof = React.useMemo(() => {
    if (!data) {
      return data;
    }
    return data.newFarmingInfo.slice(0, 5);
  }, [data]);
  const isEmpty = !reducedLastAttemptedProof?.length;
  // Rows from older harvesters have no v1/v2 split, so the table only splits when every row has it
  const cols = !isEmpty && reducedLastAttemptedProof.every(hasVersionSplit) ? splitCols : combinedCols;

  return (
    <Card
      title={<Trans>Last Attempted Proof</Trans>}
      titleVariant="h6"
      tooltip={
        <Trans>
          This table shows you the last time your farm attempted to win a block challenge.{' '}
          <Link
            target="_blank"
            href="https://github.com/Chia-Network/chia-blockchain/wiki/FAQ#what-is-the-plot-filter-and-why-didnt-my-plot-pass-it"
          >
            Learn more
          </Link>
        </Trans>
      }
      transparent
    >
      <Table
        cols={cols}
        rows={reducedLastAttemptedProof}
        isLoading={isLoading}
        caption={
          isEmpty && (
            <>
              <Trans>None of your plots have passed the plot filter yet.</Trans>

              {/* !!size && (
                <>
                  {' '}
                  <Trans>
                    But you are currently farming{' '}
                    <FormatBytes value={size} precision={3} />
                  </Trans>
                </>
              ) */}
            </>
          )
        }
      />
    </Card>
  );
}
