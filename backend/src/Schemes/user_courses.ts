import {z} from "zod";

export const courseIdParamsScheme = z.object({
    courseId: z.coerce.number()
        .int("Course ID must be an integer")
        .min(1, "Invalid course ID")
        .max(2147483647, "Invalid course ID"),
})