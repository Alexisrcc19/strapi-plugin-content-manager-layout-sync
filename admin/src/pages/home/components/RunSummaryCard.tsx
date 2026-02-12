import type { CSSProperties } from 'react';

import type { Dictionary, RunSummary, Theme } from '../types';

type Props = {
  theme: Theme;
  containerCard: CSSProperties;
  summary: RunSummary;
  dict: Dictionary;
};

const RunSummaryCard = ({ theme, containerCard, summary, dict }: Props) => {
  return (
    <section
      style={{
        ...containerCard,
        background: summary.dryRun ? `${theme.warning}14` : `${theme.success}18`,
        borderColor: summary.dryRun ? `${theme.warning}66` : `${theme.success}66`,
        padding: 16,
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 700, color: summary.dryRun ? theme.warning : theme.success }}>
        {summary.dryRun
          ? `${dict.drySummary}: ${summary.changed} ${dict.drySummarySuffix}, ${summary.failed} ${dict.failedSuffix}.`
          : `${dict.applySummary}: ${summary.applied} ${dict.appliedSuffix}, ${summary.failed} ${dict.failedSuffix}.`}
      </div>
    </section>
  );
};

export { RunSummaryCard };
