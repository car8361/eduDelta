import { z } from "zod";

export const courseIdParamsScheme = z.object({
    courseId: z.coerce.number()
        .int("Course ID must be an integer")
        .min(1, "Invalid course ID")
        .max(2147483647, "Invalid course ID"),
})

export const changeIdParamsScheme = z.object({
    courseId: z.coerce.number()
        .int("Course ID must be an integer")
        .min(1, "Invalid course ID")
        .max(2147483647, "Invalid course ID"),
    userId: z.coerce.number()
        .int("User ID must be an integer")
        .min(1, "Invalid user ID")
        .max(2147483647, "Invalid user ID"),
})

export const roleBodyScheme = z.object({
    role: z.enum(["editor", "tester"], { message: "Invalid role type"})
})