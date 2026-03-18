import { z } from 'zod';

export const createProjectSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    positionOverview: z.string().optional(),
    daysOfWork: z.number().int().positive().optional(),
    qcScore: z.number().int().min(0).max(10).optional(),
    amountPerDay: z.number().positive().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    categoryId: z.string().uuid().optional(),
    subCategoryId: z.string().uuid().optional(),
    keyResponsibilities: z.string().optional(),
    qualifications: z.string().optional(),
    status: z.enum(['draft', 'published']).optional(),
  }),
});

export const updateProjectSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    positionOverview: z.string().optional(),
    daysOfWork: z.number().int().positive().optional(),
    qcScore: z.number().int().min(0).max(10).optional(),
    amountPerDay: z.number().positive().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    categoryId: z.string().uuid().optional(),
    subCategoryId: z.string().uuid().optional(),
    keyResponsibilities: z.string().optional(),
    qualifications: z.string().optional(),
    status: z.enum(['draft', 'published']).optional(),
  }),
});

export const updateApplicationStatusSchema = z.object({
  params: z.object({
    projectId: z.string().uuid(),
  }),
  body: z.object({
    status: z.enum(['accept', 'reject']),
    userId: z.string().uuid(),
  }),
});

export const getAllProjectsByUserSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),

    search: z.string().optional().default(''),
    status: z
      .enum([
        "draft",
        "published",
        "upcoming",
        "ongoing",
        "completed",
      ])
      .optional(),

  }),
});

export const getInvitedProjectsByUserSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),

    search: z.string().optional().default(''),
    status: z
      .enum([
        "draft",
        "published",
        "upcoming",
        "ongoing",
        "completed",
      ])
      .optional(),

  }),
})

export type CreateProjectInput = z.infer<typeof createProjectSchema>['body'];
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>['body'];
export type GetAllProjectsByUserInput = z.infer<
  typeof getAllProjectsByUserSchema
>['query'];
export type UpdateApplicationStatusInput = z.infer<
  typeof updateApplicationStatusSchema
>['body'];

export type GetInvitedProjectsByUserInput = z.infer<
  typeof getInvitedProjectsByUserSchema
>['query'];
