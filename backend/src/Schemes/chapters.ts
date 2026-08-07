import {z} from "zod";

export const createBodyScheme = z.object({
    courseId: z
        .string()
        .regex(/^\d+$/, "Course ID must contain digits only")
        .transform(Number),
    title: z
        .string()
        .min(1)
        .max(64)
})

export const chaptersIdParamsScheme = z.object({
    chapterId: z
        .string()
        .regex(/^\d+$/, "Course ID must contain digits only")
        .transform(Number),
})

export const courseIdQueryScheme = z.object({
    courseId: z
        .string()
        .regex(/^\d+$/, "Course ID must contain digits only")
        .transform(Number),
})

export const updateBodyScheme = z.object({
    title: z.string(),
    content: z.array(z.record(z.string(), z.any())).or(z.string()),
})
