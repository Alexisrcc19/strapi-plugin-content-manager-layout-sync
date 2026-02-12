import type { Core } from '@strapi/strapi';
import type { SyncResult } from '../services/layout-sync/service';

type RunBody = {
  uids?: unknown;
  dryRun?: unknown;
  includeChildren?: unknown;
};

const MAX_UIDS_PER_REQUEST = 250;
const MAX_UID_LENGTH = 200;
const UID_INPUT_PATTERN = /^[a-zA-Z0-9._:-]+$/;

const isStringArray = (value: unknown): value is string[] => {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
};

type LayoutSyncCtx = {
  request?: {
    body?: RunBody;
  };
  body?: unknown;
  badRequest: (message: string) => unknown;
};

const layoutSyncController = ({ strapi }: { strapi: Core.Strapi }) => ({
  async run(ctx: LayoutSyncCtx) {
    const body = (ctx.request?.body ?? {}) as RunBody;

    if (body.uids !== undefined && !isStringArray(body.uids)) {
      return ctx.badRequest('Invalid body. "uids" must be an array of strings.');
    }

    if (body.dryRun !== undefined && typeof body.dryRun !== 'boolean') {
      return ctx.badRequest('Invalid body. "dryRun" must be a boolean.');
    }

    if (body.includeChildren !== undefined && typeof body.includeChildren !== 'boolean') {
      return ctx.badRequest('Invalid body. "includeChildren" must be a boolean.');
    }

    if (Array.isArray(body.uids)) {
      if (body.uids.length > MAX_UIDS_PER_REQUEST) {
        return ctx.badRequest(`Invalid body. Maximum ${MAX_UIDS_PER_REQUEST} UIDs per request.`);
      }

      const invalidUid = body.uids.find(
        (uid) => uid.length === 0 || uid.length > MAX_UID_LENGTH || !UID_INPUT_PATTERN.test(uid)
      );

      if (invalidUid) {
        return ctx.badRequest(
          'Invalid body. Each UID must contain only letters, numbers, ".", "_", ":" or "-".'
        );
      }
    }

    const dryRun = body.dryRun ?? true;
    const apply = !dryRun;
    const uids = body.uids ?? [];
    const includeChildren = body.includeChildren ?? false;

    const results = await strapi
      .plugin('content-manager-layout-sync')
      .service('layoutSync')
      .syncMany(uids, { dryRun, apply, includeChildren });

    const changed = results.filter((item: SyncResult) => item.changed).length;
    const failed = results.filter((item: SyncResult) => Boolean(item.error)).length;

    ctx.body = {
      dryRun,
      apply,
      includeChildren,
      total: results.length,
      changed,
      failed,
      results,
    };
  },
});

export default layoutSyncController;
