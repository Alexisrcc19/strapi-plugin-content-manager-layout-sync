import type { IntlShape } from 'react-intl';

import { getTranslation } from '../../utils/getTranslation';
import type { Dictionary } from './types';

const t = (intl: IntlShape, key: string, defaultMessage: string) =>
  intl.formatMessage({ id: getTranslation(key), defaultMessage });

const buildDictionary = (intl: IntlShape): Dictionary => ({
  title: t(intl, 'ui.title', 'Content Manager Layout Sync'),
  subtitle: t(
    intl,
    'ui.subtitle',
    'Sync the Content Manager visual order with the real schema order for content-types and components.'
  ),
  quickGuide: t(intl, 'ui.quickGuide', 'Quick Guide'),
  guide1: t(intl, 'ui.guide1', 'Enter specific UIDs or leave empty to process all.'),
  guide2: t(intl, 'ui.guide2', 'Run in dry run mode first to review impact.'),
  guide3: t(intl, 'ui.guide3', 'If result is correct, disable dry run and execute again.'),
  noteDz: t(
    intl,
    'ui.noteDz',
    'For Dynamic Zones, sync the content-type (e.g. api::page.page) and its components (e.g. default.hero, default.cta) if you want internal layouts aligned.'
  ),
  tipChildren: t(
    intl,
    'ui.tipChildren',
    'Tip: with Include children enabled, you can also write partial seeds like "page" or "hero" when they uniquely resolve. Shared components (e.g. shared.open-graph) may also appear.'
  ),
  uidsLabel: t(intl, 'ui.uidsLabel', 'UIDs (one per line or separated by comma)'),
  uidsCount: t(intl, 'ui.uidsCount', 'UIDs'),
  placeholder: t(intl, 'ui.placeholder', 'Example: api::article.article\napi::product.product'),
  dryRun: t(intl, 'ui.dryRun', 'Dry run (does not persist changes)'),
  includeChildren: t(intl, 'ui.includeChildren', 'Include children (nested components)'),
  syncNow: t(intl, 'ui.syncNow', 'Sync now'),
  syncing: t(intl, 'ui.syncing', 'Syncing...'),
  applyConfirm: t(
    intl,
    'ui.applyConfirm',
    'You are about to apply real changes to layout configuration. Do you want to continue?'
  ),
  requestError: t(intl, 'ui.requestError', 'Error running sync'),
  error: t(intl, 'ui.error', 'Error'),
  drySummary: t(intl, 'ui.drySummary', 'Dry run completed'),
  applySummary: t(intl, 'ui.applySummary', 'Changes applied'),
  drySummarySuffix: t(intl, 'ui.drySummarySuffix', 'with changes'),
  failedSuffix: t(intl, 'ui.failedSuffix', 'errors'),
  appliedSuffix: t(intl, 'ui.appliedSuffix', 'UIDs updated'),
  result: t(intl, 'ui.result', 'Result'),
  showOnly: t(intl, 'ui.showOnly', 'Show only changes/errors'),
  processed: t(intl, 'ui.processed', 'UIDs processed'),
  changed: t(intl, 'ui.changed', 'With changes'),
  failed: t(intl, 'ui.failed', 'Errors'),
  mode: t(intl, 'ui.mode', 'Execution mode'),
  modeDry: t(intl, 'ui.modeDry', 'Dry run'),
  modeApplied: t(intl, 'ui.modeApplied', 'Applied'),
  detectedChanges: t(intl, 'ui.detectedChanges', 'Detected changes'),
  noItems: t(intl, 'ui.noItems', 'No items to display with current filter.'),
  technicalDetail: t(intl, 'ui.technicalDetail', 'View technical detail (JSON)'),
  fieldsAdded: t(intl, 'ui.fieldsAdded', 'FIELDS ADDED'),
  fieldsRemoved: t(intl, 'ui.fieldsRemoved', 'FIELDS REMOVED'),
  systemFieldsHidden: t(intl, 'ui.systemFieldsHidden', 'SYSTEM FIELDS HIDDEN FROM LAYOUT'),
  fieldsReordered: t(intl, 'ui.fieldsReordered', 'fields reordered'),
  more: t(intl, 'ui.more', 'more'),
});

export { buildDictionary };
