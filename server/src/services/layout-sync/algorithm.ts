export type SchemaAttribute = {
  type?: string;
  customField?: string;
};

export type SchemaDefinition = {
  uid: string;
  attributes: Record<string, SchemaAttribute>;
};

export type EditLayoutField = {
  name: string;
  size?: number;
  [key: string]: unknown;
};

export type EditLayout = EditLayoutField[][];

export type SyncableConfiguration = {
  uid?: string;
  layouts?: {
    list?: string[];
    edit?: EditLayout;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

export type LayoutDiff = {
  changed: boolean;
  added: string[];
  removed: string[];
  moved: string[];
  before: string[];
  after: string[];
};

export type SyncLayoutResult = {
  changed: boolean;
  configuration: SyncableConfiguration;
  diff: {
    list: LayoutDiff;
    edit: LayoutDiff;
  };
};

const MAX_ROW_SIZE = 12;
const SYSTEM_FIELDS = new Set([
  'id',
  'documentId',
  'createdAt',
  'updatedAt',
  'publishedAt',
  'createdBy',
  'updatedBy',
  'locale',
  'localizations',
]);

const FULL_WIDTH_TYPES = new Set([
  'component',
  'dynamiczone',
  'media',
  'relation',
  'json',
  'blocks',
  'richtext',
  'text',
]);

const dedupe = (values: string[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    if (!seen.has(value)) {
      seen.add(value);
      result.push(value);
    }
  }

  return result;
};

const sanitizeSize = (size: number | undefined, fallback: number): number => {
  if (!Number.isInteger(size)) {
    return fallback;
  }

  const value = size as number;

  if (value < 1 || value > MAX_ROW_SIZE) {
    return fallback;
  }

  return value;
};

const inferSize = (attribute: SchemaAttribute | undefined): number => {
  if (!attribute?.type) {
    return 6;
  }

  return FULL_WIDTH_TYPES.has(attribute.type) ? 12 : 6;
};

const flattenEditLayout = (layout: EditLayout | undefined): EditLayoutField[] => {
  if (!Array.isArray(layout)) {
    return [];
  }

  const flattened: EditLayoutField[] = [];

  for (const row of layout) {
    if (!Array.isArray(row)) {
      continue;
    }

    for (const field of row) {
      if (field && typeof field.name === 'string') {
        flattened.push(field);
      }
    }
  }

  return flattened;
};

const toSequenceDiff = (before: string[], after: string[]): LayoutDiff => {
  const beforeSet = new Set(before);
  const afterSet = new Set(after);

  const added = after.filter((name) => !beforeSet.has(name));
  const removed = before.filter((name) => !afterSet.has(name));

  const beforeIndex = new Map(before.map((name, index) => [name, index]));
  const moved = after.filter((name, index) => {
    if (!beforeIndex.has(name)) {
      return false;
    }

    return beforeIndex.get(name) !== index;
  });

  return {
    changed:
      added.length > 0 ||
      removed.length > 0 ||
      moved.length > 0 ||
      before.length !== after.length,
    added,
    removed,
    moved,
    before,
    after,
  };
};

const sortBySchemaOrder = (
  fields: string[],
  schemaOrder: string[],
  schemaSet: Set<string>
): string[] => {
  const picked = dedupe(fields).filter((field) => schemaSet.has(field));
  const pickedSet = new Set(picked);

  return schemaOrder.filter((field) => pickedSet.has(field));
};

const packRows = (
  orderedNames: string[],
  existingByName: Map<string, EditLayoutField>,
  schema: SchemaDefinition
): EditLayout => {
  const rows: EditLayout = [];
  let currentRow: EditLayoutField[] = [];
  let currentSize = 0;

  const pushRow = () => {
    if (currentRow.length > 0) {
      rows.push(currentRow);
      currentRow = [];
      currentSize = 0;
    }
  };

  for (const name of orderedNames) {
    const attribute = schema.attributes[name];
    const fallbackSize = inferSize(attribute);
    const existing = existingByName.get(name);
    const nextField: EditLayoutField = {
      ...(existing ?? {}),
      name,
      size: sanitizeSize(existing?.size, fallbackSize),
    };

    const fieldSize = nextField.size ?? fallbackSize;

    if (currentSize + fieldSize > MAX_ROW_SIZE) {
      pushRow();
    }

    currentRow.push(nextField);
    currentSize += fieldSize;
  }

  pushRow();

  return rows;
};

const defaultListLayout = (schema: SchemaDefinition): string[] => {
  return Object.keys(schema.attributes)
    .filter((attribute) => !SYSTEM_FIELDS.has(attribute))
    .slice(0, 4);
};

export const syncLayoutConfiguration = (
  schema: SchemaDefinition,
  configuration: SyncableConfiguration
): SyncLayoutResult => {
  const schemaOrder = Object.keys(schema.attributes).filter((attribute) => !SYSTEM_FIELDS.has(attribute));
  const schemaSet = new Set(schemaOrder);

  const originalLayouts = configuration.layouts ?? {};
  const originalList = Array.isArray(originalLayouts.list) ? originalLayouts.list : [];
  const originalEdit = Array.isArray(originalLayouts.edit) ? originalLayouts.edit : [];

  const sortedList = sortBySchemaOrder(originalList, schemaOrder, schemaSet);
  const nextList = sortedList.length > 0 ? sortedList : defaultListLayout(schema);

  const flattenedEdit = flattenEditLayout(originalEdit);
  const existingByName = new Map<string, EditLayoutField>();
  const originalEditSequence: string[] = [];

  for (const field of flattenedEdit) {
    if (!schemaSet.has(field.name)) {
      continue;
    }

    originalEditSequence.push(field.name);

    if (!existingByName.has(field.name)) {
      existingByName.set(field.name, field);
    }
  }

  const nextEdit = packRows(schemaOrder, existingByName, schema);

  const nextConfig: SyncableConfiguration = {
    ...configuration,
    layouts: {
      ...originalLayouts,
      list: nextList,
      edit: nextEdit,
    },
  };

  const listDiff = toSequenceDiff(dedupe(originalList), nextList);
  const editDiff = toSequenceDiff(dedupe(originalEditSequence), schemaOrder);

  return {
    changed: listDiff.changed || editDiff.changed,
    configuration: nextConfig,
    diff: {
      list: listDiff,
      edit: editDiff,
    },
  };
};
