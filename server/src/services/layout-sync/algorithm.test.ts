import test from 'node:test';
import assert from 'node:assert/strict';

import { syncLayoutConfiguration, type SchemaDefinition, type SyncableConfiguration } from './algorithm';

test('syncLayoutConfiguration keeps metadata and reorders edit layout to schema order', () => {
  const schema: SchemaDefinition = {
    uid: 'api::article.article',
    attributes: {
      title: { type: 'string' },
      slug: { type: 'uid' },
      cover: { type: 'media' },
      body: { type: 'richtext' },
    },
  };

  const currentConfiguration: SyncableConfiguration = {
    settings: { mainField: 'title' },
    metadatas: {
      title: { edit: { label: 'Title' } },
    },
    layouts: {
      list: ['slug', 'title'],
      edit: [[{ name: 'slug', size: 4 }], [{ name: 'title', size: 8 }, { name: 'body', size: 12 }]],
    },
  };

  const result = syncLayoutConfiguration(schema, currentConfiguration);

  assert.equal(result.changed, true);
  assert.deepEqual(result.configuration.settings, currentConfiguration.settings);
  assert.deepEqual(result.configuration.metadatas, currentConfiguration.metadatas);
  assert.deepEqual(result.configuration.layouts?.list, ['title', 'slug']);
  assert.deepEqual(result.configuration.layouts?.edit, [
    [{ name: 'title', size: 8 }, { name: 'slug', size: 4 }],
    [{ name: 'cover', size: 12 }],
    [{ name: 'body', size: 12 }],
  ]);

  assert.deepEqual(result.diff.edit.added, ['cover']);
  assert.deepEqual(result.diff.list.moved, ['title', 'slug']);
});

test('syncLayoutConfiguration is stable when configuration already matches schema', () => {
  const schema: SchemaDefinition = {
    uid: 'default::component.hero',
    attributes: {
      headline: { type: 'string' },
      cta: { type: 'component' },
    },
  };

  const currentConfiguration: SyncableConfiguration = {
    layouts: {
      list: ['headline', 'cta'],
      edit: [[{ name: 'headline', size: 6 }], [{ name: 'cta', size: 12 }]],
    },
  };

  const result = syncLayoutConfiguration(schema, currentConfiguration);

  assert.equal(result.changed, false);
  assert.deepEqual(result.diff.edit.moved, []);
  assert.deepEqual(result.diff.list.moved, []);
});

test('syncLayoutConfiguration sanitizes invalid size while preserving field object properties', () => {
  const schema: SchemaDefinition = {
    uid: 'api::post.post',
    attributes: {
      relationField: { type: 'relation' },
      image: { type: 'media' },
      isPinned: { type: 'boolean' },
    },
  };

  const currentConfiguration: SyncableConfiguration = {
    layouts: {
      list: ['image'],
      edit: [[{ name: 'relationField', size: 30, hint: 'keep-me' }]],
    },
  };

  const result = syncLayoutConfiguration(schema, currentConfiguration);

  assert.equal(result.changed, true);
  assert.deepEqual(result.configuration.layouts?.edit, [
    [{ name: 'relationField', size: 12, hint: 'keep-me' }],
    [{ name: 'image', size: 12 }],
    [{ name: 'isPinned', size: 6 }],
  ]);
});

test('syncLayoutConfiguration excludes system fields from final layout', () => {
  const schema: SchemaDefinition = {
    uid: 'api::plan.plan',
    attributes: {
      id: { type: 'integer' },
      name: { type: 'string' },
      documentId: { type: 'uid' },
      speedValue: { type: 'string' },
      createdAt: { type: 'datetime' },
      updatedAt: { type: 'datetime' },
      locale: { type: 'string' },
    },
  };

  const currentConfiguration: SyncableConfiguration = {
    layouts: {
      list: ['id', 'name', 'speedValue'],
      edit: [[{ name: 'name', size: 6 }, { name: 'createdAt', size: 6 }]],
    },
  };

  const result = syncLayoutConfiguration(schema, currentConfiguration);

  assert.deepEqual(result.configuration.layouts?.list, ['name', 'speedValue']);
  assert.deepEqual(result.configuration.layouts?.edit, [[{ name: 'name', size: 6 }, { name: 'speedValue', size: 6 }]]);
  assert.deepEqual(result.diff.list.removed, ['id']);
  assert.deepEqual(result.diff.edit.removed, []);
});
