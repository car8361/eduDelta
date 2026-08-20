import { z } from "zod";

export const classIdParamsScheme = z.object({
    classId: z.coerce.number()
        .int("Class ID must be an integer")
        .min(1, "Invalid class id")
        .max(2147483647, "Invalid class ID"),
});

export const changeParamsScheme = z.object({
    classId: z.coerce.number()
        .int("Class ID must be an integer")
        .min(1, "Invalid class id")
        .max(2147483647, "Invalid class ID"),
    courseId: z.coerce.number()
        .int("Course ID must be an integer")
        .min(1, "Invalid course id")
        .max(2147483647, "Invalid course ID"),
});