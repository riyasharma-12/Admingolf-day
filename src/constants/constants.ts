export const PERMISSIONS = [
  "PROJECT_MANAGE",
  "USER_MANAGE",
  "APPLICATION_MANAGE",
  "QUESTION_MANAGE",
  "CATEGORY_MANAGE",
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number];