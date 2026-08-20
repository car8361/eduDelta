import { z } from "zod";

export const classIdParamsScheme = z.object({
    classId: z.coerce.number()
        .int("Class ID must be an integer")
        .min(1, "Invalid class id")
        .max(2147483647, "Invalid class ID"),
});

export const removeParamsScheme = z.object({
    classId: z.coerce.number()
        .int("Class ID must be an integer")
        .min(1, "Invalid class id")
        .max(2147483647, "Invalid class ID"),
    memberId: z.coerce.number()
        .int("Class ID must be an integer")
        .min(1, "Invalid class id")
        .max(2147483647, "Invalid class ID"),
});