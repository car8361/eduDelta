import {z} from "zod";

export const createBodyScheme = z.object({
    title: z
        .string()
        .min(1)
        .max(64),
    description: z
        .string()
})