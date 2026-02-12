import type { CSSProperties, FormEvent } from 'react';

import type { Dictionary, Theme } from '../types';

type Props = {
  theme: Theme;
  containerCard: CSSProperties;
  dict: Dictionary;
  uidsInput: string;
  uidCount: number;
  dryRun: boolean;
  includeChildren: boolean;
  isLoading: boolean;
  onUidsChange: (value: string) => void;
  onDryRunChange: (value: boolean) => void;
  onIncludeChildrenChange: (value: boolean) => void;
  onSubmit: (event: FormEvent) => void;
};

const SyncForm = ({
  theme,
  containerCard,
  dict,
  uidsInput,
  uidCount,
  dryRun,
  includeChildren,
  isLoading,
  onUidsChange,
  onDryRunChange,
  onIncludeChildrenChange,
  onSubmit,
}: Props) => {
  return (
    <form onSubmit={onSubmit} style={containerCard}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontSize: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              background: `${theme.primary}25`,
              color: theme.primary,
              borderRadius: 999,
              width: 26,
              height: 26,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
            }}
          >
            🗂
          </span>
          {dict.uidsLabel}
        </h2>

        <span
          style={{
            background: `${theme.primary}22`,
            color: theme.primary,
            borderRadius: 999,
            padding: '6px 12px',
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          {uidCount} {dict.uidsCount}
        </span>
      </div>

      <textarea
        value={uidsInput}
        onChange={(event) => onUidsChange(event.target.value)}
        placeholder={dict.placeholder}
        style={{
          width: '100%',
          minHeight: 130,
          background: theme.input,
          border: `2px solid ${theme.border}`,
          borderRadius: 8,
          padding: 16,
          color: theme.text,
          fontSize: 18,
          lineHeight: 1.35,
          fontFamily: 'Monaco, Consolas, monospace',
          resize: 'vertical',
          boxSizing: 'border-box',
        }}
      />

      <div style={{ display: 'flex', gap: 16, marginTop: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
            padding: '12px 16px',
            background: theme.input,
            borderRadius: 8,
            border: `1px solid ${theme.border}`,
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          <input
            type="checkbox"
            checked={dryRun}
            onChange={(event) => onDryRunChange(event.target.checked)}
            style={{ width: 18, height: 18, accentColor: theme.primary }}
          />
          {dict.dryRun}
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
            padding: '12px 16px',
            background: theme.input,
            borderRadius: 8,
            border: `1px solid ${theme.border}`,
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          <input
            type="checkbox"
            checked={includeChildren}
            onChange={(event) => onIncludeChildrenChange(event.target.checked)}
            style={{ width: 18, height: 18, accentColor: theme.primary }}
          />
          {dict.includeChildren}
        </label>

        <button
          type="submit"
          disabled={isLoading}
          style={{
            marginLeft: 'auto',
            background: `linear-gradient(135deg, ${theme.primary}, ${theme.primary}dd)`,
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '12px 24px',
            fontSize: 17,
            fontWeight: 700,
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.7 : 1,
          }}
        >
          {isLoading ? dict.syncing : `▶ ${dict.syncNow}`}
        </button>
      </div>
    </form>
  );
};

export { SyncForm };
