import {z} from "zod";

export const createScheme = z.object({
    title: z
        .string()
        .min(1)
        .max(64),
    description: z
        .string()
})
