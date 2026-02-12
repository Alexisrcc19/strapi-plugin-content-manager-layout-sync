import test from 'node:test';
import assert from 'node:assert/strict';

import createLayoutSyncController from './layout-sync';

const makeCtx = (body: unknown) => {
  const ctx: any = {
    request: { body },
    body: undefined,
    badRequestMessage: null,
    badRequest(message: string) {
      this.badRequestMessage = message;
      return { error: message };
    },
  };

  return ctx;
};

const createController = () => {
  const syncManyCalls: any[] = [];

  const strapi = {
    plugin: () => ({
      service: () => ({
        syncMany: async (uids: string[], options: Record<string, unknown>) => {
          syncManyCalls.push({ uids, options });
          return [
            {
              uid: 'api::page.page',
              kind: 'contentType',
              dryRun: true,
              applied: false,
              changed: true,
              storeKey: 'content_types::api::page.page',
              diff: {
                list: { changed: true, added: [], removed: [], moved: [], before: [], after: [] },
                edit: { changed: false, added: [], removed: [], moved: [], before: [], after: [] },
              },
            },
          ];
        },
      }),
    }),
  };

  return {
    controller: createLayoutSyncController({ strapi: strapi as any }),
    syncManyCalls,
  };
};

test('returns badRequest when uids type is invalid', async () => {
  const { controller } = createController();
  const ctx = makeCtx({ uids: 'api::page.page' });

  await controller.run(ctx);

  assert.equal(ctx.badRequestMessage, 'Invalid body. "uids" must be an array of strings.');
});

test('returns badRequest when includeChildren type is invalid', async () => {
  const { controller } = createController();
  const ctx = makeCtx({ includeChildren: 'yes' });

  await controller.run(ctx);

  assert.equal(ctx.badRequestMessage, 'Invalid body. "includeChildren" must be a boolean.');
});

test('returns badRequest for invalid uid characters', async () => {
  const { controller } = createController();
  const ctx = makeCtx({ uids: ['api::page.page', '../etc/passwd'] });

  await controller.run(ctx);

  assert.equal(
    ctx.badRequestMessage,
    'Invalid body. Each UID must contain only letters, numbers, ".", "_", ":" or "-".'
  );
});

test('calls syncMany and writes successful response body', async () => {
  const { controller, syncManyCalls } = createController();
  const ctx = makeCtx({ uids: ['api::page.page'], dryRun: true, includeChildren: true });

  await controller.run(ctx);

  assert.equal(syncManyCalls.length, 1);
  assert.deepEqual(syncManyCalls[0], {
    uids: ['api::page.page'],
    options: { dryRun: true, apply: false, includeChildren: true },
  });

  assert.equal(ctx.body.total, 1);
  assert.equal(ctx.body.changed, 1);
  assert.equal(ctx.body.failed, 0);
  assert.equal(ctx.body.includeChildren, true);
});
