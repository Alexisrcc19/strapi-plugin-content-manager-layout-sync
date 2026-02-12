export const SYSTEM_FIELDS = new Set([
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

export const parseUids = (input: string): string[] => {
  return [...new Set(input.split(/[\n,]/).map((item) => item.trim()).filter(Boolean))];
};

export const uniq = (values: string[]): string[] => [...new Set(values)];

export const shortList = (values: string[], max = 8, moreLabel = 'more'): string[] => {
  if (values.length <= max) {
    return values;
  }

  return [...values.slice(0, max), `... +${values.length - max} ${moreLabel}`];
};
