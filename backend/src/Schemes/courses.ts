import { z } from "zod";
import {cleanContent, strictCleanContent} from "../Utils/sanitizeHtml.js";

export const postBodyScheme = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Title cannot be empty")
        .max(64, "Title too long"),
    description: z
        .string()
        .trim()
        .min(1, "Description cannot be empty")
        .max(2000, "Description is too long")
        .transform(cleanContent),
});

export const putBodyScheme = postBodyScheme.extend({
    visibility: z
        .enum(["public", "teacher_only", "private"]),
});

export const idParamsScheme = z.object({
    courseId: z
        .coerce
        .number()
        .int("Course ID must be an integer")
        .min(1, "Invalid course ID")
        .max(2147483647, "Invalid course ID"),
});