import { z } from 'zod';

export const QuestionStepEnum = z.enum([
    'EXPERIENCE',
    'FRESHER',
    'CATEGORY',
    'METHODOLOGY',
    'ONBOARDING',
    'SCREENING',
    'TOOLS'
]);

export const QuestionTypeEnum = z.enum([
    'TEXT',
    'SINGLE_SELECT',
    'MULTI_SELECT',
    'BOOLEAN',
]);

export const createQuestionSchema = z.object({
    body: z
        .object({
            step: QuestionStepEnum,
            type: QuestionTypeEnum,
            question: z
                .string({
                    required_error: 'Question is required',
                    invalid_type_error: 'Question must be a string',
                })
                .min(5, 'Question must be at least 5 characters')
                .trim(),
            isOptional: z.boolean().optional().default(false),
            options: z
                .array(
                    z.object({
                        value: z
                            .string()
                            .min(1, 'Option value cannot be empty')
                            .trim(),
                    })
                )
                .optional(),
        })
        .superRefine((data, ctx) => {
            const needsOptions = ['SINGLE_SELECT', 'MULTI_SELECT'].includes(data.type);
            const forbidsOptions = ['TEXT', 'BOOLEAN'].includes(data.type);

            if (needsOptions && (!data.options || data.options.length < 2)) {
                ctx.addIssue({
                    path: ['options'],
                    message: 'At least 2 options are required for this question type',
                    code: z.ZodIssueCode.custom,
                });
            }

            if (forbidsOptions && data.options?.length) {
                ctx.addIssue({
                    path: ['options'],
                    message: 'Options are not allowed for this question type',
                    code: z.ZodIssueCode.custom,
                });
            }
        }),
});


export const updateQuestionSchema = z.object({
    params: z.object({
        questionId: z.string().uuid('Invalid question id'),
    }),
    body: z.object({
        step: QuestionStepEnum.optional(),
        type: QuestionTypeEnum.optional(),
        question: z.string().min(5).trim().optional(),
        isOptional: z.boolean().optional(),
        options: z
            .array(
                z.object({
                    value: z.string().min(1).trim(),
                })
            )
            .optional(),
    }),
});

// export const submitAnswersSchema = z.object({
//     body: z.object({
//         step: QuestionStepEnum,
//         answers: z
//             .array(
//                 z.object({
//                     questionId: z.string().uuid('Invalid question id'),
//                     answerText: z.string().trim().optional(),
//                     answerBoolean: z.boolean().optional(),
//                     answerOptions: z.array(z.string().uuid()).optional(),
//                 }).superRefine((data, ctx) => {
//                     const filled =
//                         (data.answerText ? 1 : 0) +
//                         (typeof data.answerBoolean === 'boolean' ? 1 : 0) +
//                         (data.answerOptions?.length ? 1 : 0);


//                     if (filled !== 1) {
//                         ctx.addIssue({
//                             message: 'Exactly one answer type must be provided',
//                             code: z.ZodIssueCode.custom,
//                         });
//                     }
//                 })
//             )
//             .min(1, 'At least one answer is required'),
//     }),
// });

export const submitAnswersSchema = z.object({
    body: z.object({
        step: QuestionStepEnum,

        answers: z.array(
            z.object({
                questionId: z.string().uuid('Invalid question id'),
                answerText: z.string().trim().optional(),
                answerBoolean: z.boolean().optional(),
                answerOptions: z.array(z.string().uuid()).optional(),
            })
        ).min(1, 'At least one answer is required'),
    })
        .superRefine((data, ctx) => {

            const { step, answers } = data;

            for (const ans of answers) {

                const filled =
                    (ans.answerText ? 1 : 0) +
                    (typeof ans.answerBoolean === 'boolean' ? 1 : 0) +
                    (ans.answerOptions?.length ? 1 : 0);

                // ⭐ CATEGORY RULE
                if (step === 'CATEGORY') {

                    if (!ans.answerText || !ans.answerOptions?.length) {
                        ctx.addIssue({
                            path: ['answers'],
                            message: 'CATEGORY step requires both subcategory selections and Zen/Others values',
                            code: z.ZodIssueCode.custom,
                        });
                    }

                    continue;
                }

                // ⭐ NORMAL QUESTION RULE
                if (filled !== 1) {
                    ctx.addIssue({
                        path: ['answers'],
                        message: 'Exactly one answer type must be provided',
                        code: z.ZodIssueCode.custom,
                    });
                }
            }
        })
});



export const getQuestionsByStepSchema = z.object({
    query: z.object({
        step: QuestionStepEnum,
    }),
});

export const getQuestionByIdSchema = z.object({
    params: z.object({
        questionId: z.string().uuid('Invalid question id'),
    }),
});

