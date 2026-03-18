import { z } from 'zod';

export const saveSelectionsSchema = z.object({
  body: z.object({
    selections: z.array(
      z.object({
        categoryId: z.string().uuid(),
        subCategoryId: z.string().uuid(),
        hasZen: z.boolean(),
        hasOthers: z.boolean(),
      })
    ),
  }),
});

export type SaveSelectionsInput = z.infer<typeof saveSelectionsSchema>['body'];
