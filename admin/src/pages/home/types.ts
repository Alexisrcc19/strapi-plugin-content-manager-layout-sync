import type { CSSProperties } from 'react';

export type DiffSection = {
  added: string[];
  removed: string[];
  moved: string[];
};

export type SyncResponseItem = {
  uid: string;
  kind: 'contentType' | 'component';
  dryRun: boolean;
  applied: boolean;
  changed: boolean;
  storeKey: string;
  error?: string;
  diff: {
    list: DiffSection;
    edit: DiffSection;
  };
};

export type SyncResponse = {
  dryRun: boolean;
  apply: boolean;
  includeChildren?: boolean;
  total: number;
  changed: number;
  failed: number;
  results: SyncResponseItem[];
};

export type RunSummary = {
  dryRun: boolean;
  changed: number;
  failed: number;
  applied: number;
};

export type Theme = {
  page: string;
  card: string;
  cardAlt: string;
  text: string;
  textSoft: string;
  border: string;
  input: string;
  primary: string;
  success: string;
  warning: string;
  danger: string;
  shadow: string;
};

export type Dictionary = {
  title: string;
  subtitle: string;
  quickGuide: string;
  guide1: string;
  guide2: string;
  guide3: string;
  noteDz: string;
  tipChildren: string;
  uidsLabel: string;
  uidsCount: string;
  placeholder: string;
  dryRun: string;
  includeChildren: string;
  syncNow: string;
  syncing: string;
  applyConfirm: string;
  requestError: string;
  error: string;
  drySummary: string;
  applySummary: string;
  drySummarySuffix: string;
  failedSuffix: string;
  appliedSuffix: string;
  result: string;
  showOnly: string;
  processed: string;
  changed: string;
  failed: string;
  mode: string;
  modeDry: string;
  modeApplied: string;
  detectedChanges: string;
  noItems: string;
  technicalDetail: string;
  fieldsAdded: string;
  fieldsRemoved: string;
  systemFieldsHidden: string;
  fieldsReordered: string;
  more: string;
};

export type CommonCardProps = {
  theme: Theme;
  containerCard: CSSProperties;
};
