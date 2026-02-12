import type { Theme } from './types';

export const DARK_THEME: Theme = {
  page: '#212134',
  card: '#32324d',
  cardAlt: '#181826',
  text: '#ffffff',
  textSoft: '#a5a5ba',
  border: '#4a4a6a',
  input: '#181826',
  primary: '#7b79ff',
  success: '#5cb176',
  warning: '#f29d41',
  danger: '#ee5e52',
  shadow: '0 2px 8px rgba(0,0,0,0.2)',
};

export const LIGHT_THEME: Theme = {
  page: '#f6f6f9',
  card: '#ffffff',
  cardAlt: '#ffffff',
  text: '#32324d',
  textSoft: '#666687',
  border: '#dcdce4',
  input: '#ffffff',
  primary: '#4945ff',
  success: '#328048',
  warning: '#d9822f',
  danger: '#d02b20',
  shadow: '0 2px 8px rgba(0,0,0,0.04)',
};

export const detectDarkTheme = () => {
  if (typeof document === 'undefined') {
    return true;
  }

  const candidates = [
    document.documentElement.getAttribute('data-theme'),
    document.body.getAttribute('data-theme'),
    document.documentElement.getAttribute('data-strapi-theme'),
    document.body.getAttribute('data-strapi-theme'),
    document.documentElement.className,
    document.body.className,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (candidates.includes('light')) {
    return false;
  }

  if (candidates.includes('dark')) {
    return true;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};
