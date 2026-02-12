import type { CSSProperties } from 'react';

import type { Dictionary, Theme } from '../types';

type Props = {
  theme: Theme;
  containerCard: CSSProperties;
  dict: Dictionary;
};

const GuideCard = ({ theme, containerCard, dict }: Props) => {
  return (
    <section style={containerCard}>
      <h2 style={{ fontSize: 26, margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span
          style={{
            background: `${theme.warning}20`,
            color: theme.warning,
            borderRadius: 999,
            width: 28,
            height: 28,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 15,
          }}
        >
          ⚡
        </span>
        {dict.quickGuide}
      </h2>

      <div style={{ display: 'grid', gap: 12 }}>
        {[dict.guide1, dict.guide2, dict.guide3].map((text, i) => (
          <div key={text} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 16, color: theme.textSoft }}>
            <span
              style={{
                minWidth: 26,
                textAlign: 'center',
                borderRadius: 6,
                fontWeight: 700,
                padding: '4px 6px',
                background: `${theme.primary}22`,
                color: theme.primary,
              }}
            >
              {i + 1}
            </span>
            <span>{text}</span>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 14,
          fontSize: 14,
          color: theme.textSoft,
          background: theme.input,
          border: `1px solid ${theme.border}`,
          borderRadius: 8,
          padding: '10px 12px',
          lineHeight: 1.45,
        }}
      >
        {dict.noteDz}
      </div>

      <div style={{ marginTop: 8, fontSize: 13, color: theme.textSoft }}>{dict.tipChildren}</div>
    </section>
  );
};

export { GuideCard };
