import { Main } from '@strapi/design-system';
import { useFetchClient } from '@strapi/strapi/admin';
import { useIntl } from 'react-intl';
import { FormEvent, useEffect, useMemo, useState, type CSSProperties } from 'react';

import { GuideCard } from './home/components/GuideCard';
import { PageHeader } from './home/components/PageHeader';
import { ResultsPanel } from './home/components/ResultsPanel';
import { RunSummaryCard } from './home/components/RunSummaryCard';
import { SyncForm } from './home/components/SyncForm';
import { buildDictionary } from './home/i18n';
import { DARK_THEME, detectDarkTheme, LIGHT_THEME } from './home/theme';
import type { RunSummary, SyncResponse } from './home/types';
import { parseUids } from './home/utils';

const HomePage = () => {
  const { post } = useFetchClient();
  const intl = useIntl();
  const dict = useMemo(() => buildDictionary(intl), [intl]);

  const [uidsInput, setUidsInput] = useState('');
  const [dryRun, setDryRun] = useState(true);
  const [includeChildren, setIncludeChildren] = useState(false);
  const [showOnlyChanges, setShowOnlyChanges] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<SyncResponse | null>(null);
  const [expandedUid, setExpandedUid] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() => detectDarkTheme());
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);

  useEffect(() => {
    const updateTheme = () => setIsDark(detectDarkTheme());
    updateTheme();

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-strapi-theme', 'class'],
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-strapi-theme', 'class'],
    });

    return () => observer.disconnect();
  }, []);

  const theme = isDark ? DARK_THEME : LIGHT_THEME;
  const uidList = useMemo(() => parseUids(uidsInput), [uidsInput]);

  const visibleResults = useMemo(() => {
    if (!response) return [];
    if (!showOnlyChanges) return response.results;

    return response.results.filter((item) => item.changed || Boolean(item.error));
  }, [response, showOnlyChanges]);

  const onSync = async (event: FormEvent) => {
    event.preventDefault();

    if (!dryRun) {
      const confirmed = window.confirm(dict.applyConfirm);

      if (!confirmed) {
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload: { uids?: string[]; dryRun: boolean; includeChildren: boolean } = {
        dryRun,
        includeChildren,
      };

      if (uidList.length > 0) payload.uids = uidList;

      const result = await post('/content-manager-layout-sync/layout-sync/run', payload);
      const data = result.data as SyncResponse;
      setResponse(data);
      setRunSummary({
        dryRun: data.dryRun,
        changed: data.changed,
        failed: data.failed,
        applied: data.results.filter((item) => item.applied).length,
      });

      const firstChanged = data.results.find((item) => item.changed || Boolean(item.error));
      setExpandedUid(firstChanged?.uid ?? null);
    } catch (err: unknown) {
      const maybeError = err as { response?: { data?: { error?: { message?: string } } }; message?: string };
      setError(maybeError?.response?.data?.error?.message ?? maybeError?.message ?? dict.requestError);
      setResponse(null);
      setExpandedUid(null);
      setRunSummary(null);
    } finally {
      setIsLoading(false);
    }
  };

  const containerCard: CSSProperties = {
    background: theme.card,
    border: `1px solid ${theme.border}`,
    borderRadius: 12,
    padding: 24,
    boxShadow: theme.shadow,
  };

  return (
    <Main
      style={{
        minHeight: '100vh',
        background: theme.page,
        color: theme.text,
        padding: '32px',
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gap: 24 }}>
        <PageHeader theme={theme} title={dict.title} dict={dict} />

        <GuideCard theme={theme} containerCard={containerCard} dict={dict} />

        <SyncForm
          theme={theme}
          containerCard={containerCard}
          dict={dict}
          uidsInput={uidsInput}
          uidCount={uidList.length}
          dryRun={dryRun}
          includeChildren={includeChildren}
          isLoading={isLoading}
          onUidsChange={setUidsInput}
          onDryRunChange={setDryRun}
          onIncludeChildrenChange={setIncludeChildren}
          onSubmit={onSync}
        />

        {error ? (
          <section
            style={{
              ...containerCard,
              background: `${theme.danger}1a`,
              borderColor: `${theme.danger}88`,
            }}
          >
            <h3 style={{ margin: '0 0 8px 0', color: theme.danger, fontSize: 20 }}>{dict.error}</h3>
            <p style={{ margin: 0, color: theme.danger, fontSize: 16 }}>{error}</p>
          </section>
        ) : null}

        {runSummary ? (
          <RunSummaryCard theme={theme} containerCard={containerCard} summary={runSummary} dict={dict} />
        ) : null}

        {response ? (
          <ResultsPanel
            theme={theme}
            containerCard={containerCard}
            response={response}
            dict={dict}
            showOnlyChanges={showOnlyChanges}
            visibleResults={visibleResults}
            expandedUid={expandedUid}
            onShowOnlyChangesChange={setShowOnlyChanges}
            onToggleItem={(uid) => setExpandedUid((current) => (current === uid ? null : uid))}
          />
        ) : null}
      </div>
    </Main>
  );
};

export { HomePage };
