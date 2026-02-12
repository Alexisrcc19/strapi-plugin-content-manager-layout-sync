import type { Dictionary, Theme } from '../types';

type Props = {
  theme: Theme;
  title: string;
  dict: Dictionary;
};

const PageHeader = ({ theme, title, dict }: Props) => {
  return (
    <header style={{ display: 'grid', gap: 8 }}>
      <h1 style={{ margin: 0, fontSize: 36, lineHeight: 1.1, display: 'flex', alignItems: 'center', gap: 10 }}>
        <span
          style={{
            background: `${theme.primary}25`,
            color: theme.primary,
            borderRadius: 999,
            width: 30,
            height: 30,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
          }}
        >
          🔄
        </span>
        {title}
      </h1>
      <p style={{ margin: 0, color: theme.textSoft, fontSize: 18, maxWidth: 980 }}>{dict.subtitle}</p>
    </header>
  );
};

export { PageHeader };
