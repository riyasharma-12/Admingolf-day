import { z } from 'zod';

export const updateUserSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    phone: z.string().optional(),
    role: z.string().optional(),
  }),
});

export const getAllUserProfilesSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),

    searchKey: z.string().optional().default(''),

    fromDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format must be YYYY-MM-DD')
      .optional(),

    toDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format must be YYYY-MM-DD')
      .optional(),

    status: z
      .enum(['PENDING', 'APPROVED', 'REJECTED'])
      .optional(),
  }),
});

export const updateProfileStatusSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),

  query: z.object({
    status: z.enum(['PENDING', 'APPROVED', 'REJECTED']),
  }),
  body: z.object({
    qcscore: z.number().optional(),
    badge: z.string().optional(),
  }),
});

export const getUserProfileByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const updateCategoryProjectCountSchema = z.object({
  params: z.object({
    subCategoryId: z.string().uuid(),
  }),
  body: z.object({
    projectCount: z.number().int().min(0),
    userId: z.string().uuid(),
  }),
});




export type UpdateUserInput = z.infer<typeof updateUserSchema>['body'];
export type GetAllUserProfilesInput = z.infer<typeof getAllUserProfilesSchema>['query'];
export type UpdateProfileStatusInput = z.infer<typeof updateProfileStatusSchema>['query'];
export type GetUserProfileByIdInput = z.infer<typeof getUserProfileByIdSchema>['params'];
export type UpdateCategoryProjectCountInput = z.infer<typeof updateCategoryProjectCountSchema>['body'];

