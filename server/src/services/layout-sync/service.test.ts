import test from 'node:test';
import assert from 'node:assert/strict';

import createLayoutSyncService from './service';

const createMockStrapi = () => {
  const strapi = {
    store: () => ({
      get: async () => null,
      set: async () => undefined,
    }),
    contentTypes: {
      'api::page.page': {
        uid: 'api::page.page',
        attributes: {
          hero: { type: 'component', component: 'default.hero' },
          blocks: { type: 'dynamiczone', components: ['default.cta', 'shared.open-graph'] },
        },
      },
      'api::post.post': {
        uid: 'api::post.post',
        attributes: {},
      },
    },
    components: {
      'default.hero': {
        uid: 'default.hero',
        attributes: {
          title: { type: 'component', component: 'shared.typography' },
        },
      },
      'default.cta': {
        uid: 'default.cta',
        attributes: {},
      },
      'shared.open-graph': {
        uid: 'shared.open-graph',
        attributes: {},
      },
      'shared.typography': {
        uid: 'shared.typography',
        attributes: {},
      },
    },
    log: {
      info: () => undefined,
    },
  };

  return strapi as any;
};

test('resolveRequestedUids resolves unique partial tokens safely', () => {
  const service = createLayoutSyncService({ strapi: createMockStrapi() });

  assert.deepEqual(service.resolveRequestedUids(['page'], false), ['api::page.page']);
  assert.deepEqual(service.resolveRequestedUids(['hero'], false), ['default.hero']);
});

test('resolveRequestedUids expands nested components when includeChildren is true', () => {
  const service = createLayoutSyncService({ strapi: createMockStrapi() });

  const resolved = service.resolveRequestedUids(['api::page.page'], true);

  assert.equal(resolved.includes('api::page.page'), true);
  assert.equal(resolved.includes('default.hero'), true);
  assert.equal(resolved.includes('default.cta'), true);
  assert.equal(resolved.includes('shared.open-graph'), true);
  assert.equal(resolved.includes('shared.typography'), true);
});

test('resolveRequestedUids does not broad-match ambiguous partials', () => {
  const service = createLayoutSyncService({ strapi: createMockStrapi() });

  const resolved = service.resolveRequestedUids(['default'], false);

  assert.deepEqual(resolved, ['default']);
});
