export const targetTypes = ['user', 'course'] as const;
export const reasonTypes = ['spam', 'inappropriate', 'other'] as const;

export type targetType = typeof targetTypes[number];
export type reasonType = typeof reasonTypes[number];