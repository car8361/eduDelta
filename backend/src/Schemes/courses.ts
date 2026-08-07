import {z} from "zod";

export const bodyScheme = z.object({
    title: z
        .string()
        .min(1)
        .max(64),
    description: z
        .string()
})

export const idParamsScheme = z.object({
    courseId: z
        .string()
        .regex(/^\d+$/, "Course ID must contain digits only")
        .transform(Number),
})