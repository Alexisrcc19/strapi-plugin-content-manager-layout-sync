import type { Core } from '@strapi/strapi';

import {
  syncLayoutConfiguration,
  type SchemaDefinition,
  type SyncLayoutResult,
  type SyncableConfiguration,
} from './algorithm';

type SyncKind = 'contentType' | 'component';

type SyncOptions = {
  dryRun?: boolean;
  apply?: boolean;
  includeChildren?: boolean;
};

export type SyncResult = {
  uid: string;
  kind: SyncKind;
  dryRun: boolean;
  applied: boolean;
  changed: boolean;
  storeKey: string;
  diff: SyncLayoutResult['diff'];
  error?: string;
};

type SchemaAttribute = {
  type?: string;
  component?: string;
  components?: string[];
};

const DEFAULT_CONFIGURATION: SyncableConfiguration = {
  settings: {},
  metadatas: {},
  layouts: {
    list: [],
    edit: [],
  },
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
};

const uniqueStrings = (values: string[]): string[] => {
  return [...new Set(values.filter((value) => typeof value === 'string' && value.trim().length > 0))];
};

const isInternalUid = (uid: string): boolean => {
  return uid.startsWith('admin::') || uid.startsWith('strapi::');
};

const createLayoutSyncService = ({ strapi }: { strapi: Core.Strapi }) => {
  const cmStore = strapi.store({ type: 'plugin', name: 'content_manager' });

  const getSchemaByUid = (uid: string): { kind: SyncKind; schema: SchemaDefinition } | null => {
    const component = strapi.components?.[uid] as SchemaDefinition | undefined;

    if (component) {
      return { kind: 'component', schema: component };
    }

    const contentType = strapi.contentTypes?.[uid] as SchemaDefinition | undefined;

    if (contentType) {
      return { kind: 'contentType', schema: contentType };
    }

    return null;
  };

  const toStoreKey = (uid: string, kind: SyncKind): string => {
    const prefix = kind === 'component' ? 'components' : 'content_types';

    return `${prefix}::${uid}`;
  };

  const getAllManagedUids = (): string[] => {
    const contentTypeUids = Object.keys(strapi.contentTypes ?? {}).filter((uid) => !isInternalUid(uid));
    const componentUids = Object.keys(strapi.components ?? {});

    return uniqueStrings([...contentTypeUids, ...componentUids]);
  };

  const resolveUidCandidates = (input: string, allUids: string[]): string[] => {
    const token = input.trim();

    if (!token) {
      return [];
    }

    if (allUids.includes(token)) {
      return [token];
    }

    const normalizedToken = token.toLowerCase();
    const bySuffix = allUids.filter((uid) => uid.toLowerCase().endsWith(`.${normalizedToken}`));

    if (bySuffix.length === 1) {
      return bySuffix;
    }

    // Avoid broad/ambiguous matching for safety; unresolved token will be reported by sync().
    if (bySuffix.length > 1) {
      return [token];
    }

    return [token];
  };

  const collectChildComponentUids = (uid: string, visited: Set<string>): string[] => {
    if (visited.has(uid)) {
      return [];
    }

    visited.add(uid);

    const schemaRef = getSchemaByUid(uid);

    if (!schemaRef?.schema?.attributes) {
      return [];
    }

    const directChildren = new Set<string>();

    for (const attribute of Object.values(schemaRef.schema.attributes as Record<string, SchemaAttribute>)) {
      if (attribute?.type === 'component' && typeof attribute.component === 'string') {
        directChildren.add(attribute.component);
      }

      if (attribute?.type === 'dynamiczone' && Array.isArray(attribute.components)) {
        for (const componentUid of attribute.components) {
          if (typeof componentUid === 'string') {
            directChildren.add(componentUid);
          }
        }
      }
    }

    const descendants = new Set<string>(directChildren);

    for (const childUid of directChildren) {
      for (const nested of collectChildComponentUids(childUid, visited)) {
        descendants.add(nested);
      }
    }

    return [...descendants];
  };

  const resolveRequestedUids = (uids: string[], includeChildren: boolean): string[] => {
    const allUids = getAllManagedUids();

    if (uids.length === 0) {
      return allUids;
    }

    const seeds = uniqueStrings(uids.flatMap((uid) => resolveUidCandidates(uid, allUids)));

    if (!includeChildren) {
      return seeds;
    }

    const withChildren = new Set<string>(seeds);

    for (const uid of seeds) {
      for (const childUid of collectChildComponentUids(uid, new Set<string>())) {
        withChildren.add(childUid);
      }
    }

    return [...withChildren];
  };

  const getStoredConfiguration = async (storeKey: string): Promise<SyncableConfiguration> => {
    const raw = await cmStore.get({ key: `configuration_${storeKey}` });

    if (!isRecord(raw)) {
      return { ...DEFAULT_CONFIGURATION };
    }

    const layouts = isRecord(raw.layouts) ? raw.layouts : {};

    return {
      ...raw,
      layouts: {
        ...layouts,
        list: Array.isArray(layouts.list) ? layouts.list : [],
        edit: Array.isArray(layouts.edit) ? layouts.edit : [],
      },
    };
  };

  const persistConfiguration = async (storeKey: string, value: SyncableConfiguration): Promise<void> => {
    await cmStore.set({
      key: `configuration_${storeKey}`,
      value,
    });
  };

  const sync = async (uid: string, options: SyncOptions = {}): Promise<SyncResult> => {
    const schemaRef = getSchemaByUid(uid);
    const dryRun = options.dryRun ?? true;
    const apply = options.apply ?? !dryRun;

    if (!schemaRef) {
      return {
        uid,
        kind: 'contentType',
        dryRun,
        applied: false,
        changed: false,
        storeKey: '',
        diff: {
          list: { changed: false, added: [], removed: [], moved: [], before: [], after: [] },
          edit: { changed: false, added: [], removed: [], moved: [], before: [], after: [] },
        },
        error: `UID not found: ${uid}`,
      };
    }

    const { kind, schema } = schemaRef;
    const storeKey = toStoreKey(uid, kind);
    const currentConfig = await getStoredConfiguration(storeKey);
    const syncResult = syncLayoutConfiguration(schema, currentConfig);

    if (syncResult.changed && apply && !dryRun) {
      await persistConfiguration(storeKey, syncResult.configuration);
    }

    strapi.log.info(
      `[content-manager-layout-sync] uid=${uid} changed=${syncResult.changed} dryRun=${dryRun} applied=${
        syncResult.changed && apply && !dryRun
      }`
    );

    return {
      uid,
      kind,
      dryRun,
      applied: Boolean(syncResult.changed && apply && !dryRun),
      changed: syncResult.changed,
      storeKey,
      diff: syncResult.diff,
    };
  };

  const syncMany = async (uids: string[] = [], options: SyncOptions = {}): Promise<SyncResult[]> => {
    const includeChildren = options.includeChildren ?? false;
    const targetUids = resolveRequestedUids(uniqueStrings(uids), includeChildren);
    const results: SyncResult[] = [];

    for (const uid of targetUids) {
      results.push(await sync(uid, options));
    }

    return results;
  };

  return {
    sync,
    syncMany,
    getAllManagedUids,
    resolveRequestedUids,
  };
};

export default createLayoutSyncService;
