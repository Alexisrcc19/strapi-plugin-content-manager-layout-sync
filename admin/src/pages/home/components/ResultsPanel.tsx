import type { CSSProperties } from 'react';

import type { Dictionary, SyncResponse, SyncResponseItem, Theme } from '../types';
import { SYSTEM_FIELDS, shortList, uniq } from '../utils';

type Props = {
  theme: Theme;
  containerCard: CSSProperties;
  response: SyncResponse;
  dict: Dictionary;
  showOnlyChanges: boolean;
  visibleResults: SyncResponseItem[];
  expandedUid: string | null;
  onShowOnlyChangesChange: (value: boolean) => void;
  onToggleItem: (uid: string) => void;
};

const ResultsPanel = ({
  theme,
  containerCard,
  response,
  dict,
  showOnlyChanges,
  visibleResults,
  expandedUid,
  onShowOnlyChangesChange,
  onToggleItem,
}: Props) => {
  return (
    <section style={containerCard}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 12, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontSize: 28 }}>{dict.result}</h2>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, color: theme.textSoft }}>
          <input
            type="checkbox"
            checked={showOnlyChanges}
            onChange={(event) => onShowOnlyChangesChange(event.target.checked)}
            style={{ width: 16, height: 16, accentColor: theme.primary }}
          />
          {dict.showOnly}
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 24 }}>
        <MetricCard theme={theme} icon="🗂" label={dict.processed} value={response.total} color={theme.primary} />
        <MetricCard theme={theme} icon="!" label={dict.changed} value={response.changed} color={theme.warning} />
        <MetricCard
          theme={theme}
          icon="✓"
          label={dict.failed}
          value={response.failed}
          color={response.failed > 0 ? theme.danger : theme.success}
        />
        <MetricCard
          theme={theme}
          icon="⚙"
          label={dict.mode}
          value={response.dryRun ? dict.modeDry : dict.modeApplied}
          color={theme.text}
          isText
        />
      </div>

      <h3 style={{ margin: '0 0 16px 0', fontSize: 24, color: theme.textSoft }}>{dict.detectedChanges}</h3>

      <div style={{ display: 'grid', gap: 12 }}>
        {visibleResults.length === 0 ? (
          <div
            style={{
              background: theme.input,
              border: `1px solid ${theme.border}`,
              borderRadius: 8,
              padding: 16,
              fontSize: 15,
              color: theme.textSoft,
            }}
          >
            {dict.noItems}
          </div>
        ) : (
          visibleResults.map((item) => {
            const isOpen = expandedUid === item.uid;
            const added = uniq([...item.diff.list.added, ...item.diff.edit.added]);
            const removed = uniq([...item.diff.list.removed, ...item.diff.edit.removed]);
            const moved = uniq([...item.diff.list.moved, ...item.diff.edit.moved]);

            return (
              <article
                key={item.uid}
                style={{ background: theme.input, border: `1px solid ${theme.border}`, borderRadius: 8, overflow: 'hidden' }}
              >
                <button
                  type="button"
                  onClick={() => onToggleItem(item.uid)}
                  style={{
                    width: '100%',
                    background: isOpen ? `${theme.border}66` : 'transparent',
                    border: 'none',
                    padding: 16,
                    textAlign: 'left',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <div style={{ fontFamily: 'Monaco, Consolas, monospace', fontSize: 22, fontWeight: 700, color: theme.text }}>
                      {item.uid}
                    </div>
                    <div style={{ fontSize: 14, color: theme.textSoft }}>{item.kind}</div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ChangeBadge count={added.length} label="+" color={theme.success} />
                    <ChangeBadge count={removed.length} label="-" color={theme.danger} />
                    {moved.length > 0 ? <ChangeBadge count={moved.length} label="↕" color={theme.warning} /> : null}
                    <span style={{ fontSize: 20, color: theme.textSoft }}>{isOpen ? '▴' : '▾'}</span>
                  </div>
                </button>

                {isOpen ? (
                  <div style={{ padding: '0 16px 16px' }}>
                    {item.error ? (
                      <div
                        style={{
                          background: `${theme.danger}1a`,
                          borderRadius: 8,
                          padding: 12,
                          color: theme.danger,
                          fontSize: 15,
                        }}
                      >
                        {item.error}
                      </div>
                    ) : null}

                    {added.length > 0 ? (
                      <ChangeDetail
                        title={dict.fieldsAdded}
                        symbol="+"
                        color={theme.success}
                        items={shortList(added, 8, dict.more)}
                        theme={theme}
                      />
                    ) : null}

                    {removed.length > 0 ? (
                      <ChangeDetail
                        title={removed.some((field) => SYSTEM_FIELDS.has(field)) ? dict.systemFieldsHidden : dict.fieldsRemoved}
                        symbol="-"
                        color={theme.danger}
                        items={shortList(removed, 8, dict.more)}
                        theme={theme}
                      />
                    ) : null}

                    {moved.length > 0 ? (
                      <ReorderedDetail
                        count={moved.length}
                        preview={shortList(moved, 10, dict.more)}
                        theme={theme}
                        label={dict.fieldsReordered}
                      />
                    ) : null}

                    <details style={{ marginTop: 10 }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 700, color: theme.textSoft, fontSize: 14 }}>
                        {dict.technicalDetail}
                      </summary>
                      <pre
                        style={{
                          marginTop: 8,
                          background: theme.card,
                          border: `1px solid ${theme.border}`,
                          borderRadius: 8,
                          padding: 12,
                          color: theme.text,
                          whiteSpace: 'pre-wrap',
                          overflowX: 'auto',
                          fontSize: 13,
                        }}
                      >
                        {JSON.stringify(item, null, 2)}
                      </pre>
                    </details>
                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
};

function MetricCard({
  icon,
  label,
  value,
  color,
  theme,
  isText,
}: {
  icon: string;
  label: string;
  value: number | string;
  color: string;
  theme: Theme;
  isText?: boolean;
}) {
  return (
    <div
      style={{
        background: theme.input,
        border: `1px solid ${theme.border}`,
        borderRadius: 8,
        padding: 20,
        display: 'grid',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            color,
            fontSize: 18,
            fontWeight: 700,
            width: 32,
            height: 32,
            borderRadius: 999,
            background: `${color}20`,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </span>
        <div style={{ fontSize: isText ? 30 : 40, fontWeight: 700, color: isText ? theme.text : color }}>{value}</div>
      </div>
      <div style={{ fontSize: 16, color: theme.textSoft, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

function ChangeBadge({ count, label, color }: { count: number; label: string; color: string }) {
  return (
    <div
      style={{
        background: `${color}22`,
        color,
        padding: '6px 11px',
        borderRadius: 999,
        fontSize: 14,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        gap: 5,
      }}
    >
      <span>{label}</span>
      <span>{count}</span>
    </div>
  );
}

function ChangeDetail({
  title,
  symbol,
  color,
  items,
  theme,
}: {
  title: string;
  symbol: string;
  color: string;
  items: string[];
  theme: Theme;
}) {
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: theme.textSoft, marginBottom: 8, letterSpacing: 0.4 }}>{title}</div>
      <div style={{ display: 'grid', gap: 5 }}>
        {items.map((item) => (
          <div
            key={`${title}-${item}`}
            style={{
              background: `${color}14`,
              borderRadius: 6,
              padding: '8px 10px',
              fontSize: 15,
              fontFamily: 'Monaco, Consolas, monospace',
              display: 'flex',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <span style={{ color, fontWeight: 700 }}>{symbol}</span>
            <span style={{ color: theme.text }}>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReorderedDetail({
  count,
  preview,
  theme,
  label,
}: {
  count: number;
  preview: string[];
  theme: Theme;
  label: string;
}) {
  return (
    <div style={{ marginTop: 8, background: `${theme.warning}14`, borderRadius: 6, padding: '10px 12px' }}>
      <div style={{ fontSize: 15, color: theme.text, marginBottom: 4 }}>
        ↕ {count} {label}
      </div>
      {preview.length > 0 ? <div style={{ fontSize: 13, color: theme.textSoft }}>{preview.join(', ')}</div> : null}
    </div>
  );
}

export { ResultsPanel };
