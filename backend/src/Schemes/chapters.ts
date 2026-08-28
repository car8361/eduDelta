import { z } from "zod";
import {sanitizeJsonDeep} from "../Utils/sanitizeHtml.js";

export const createBodyScheme = z.object({
    courseId: z
        .coerce
        .number()
        .int("Course ID must be an integer")
        .min(1, "Invalid course id")
        .max(2147483647, "Invalid course id"),
    title: z
        .string()
        .trim()
        .min(1, "Title cannot be empty")
        .max(64, "Title too long")
});

export const chapterIdParamsScheme = z.object({
    chapterId: z
        .coerce
        .number()
        .int("Chapter ID must be an integer")
        .min(1, "Invalid chapter ID")
        .max(2147483647, "Invalid chapter ID"),
});

export const courseIdQueryScheme = z.object({
    courseId: z
        .coerce
        .number()
        .int("Course ID must be an integer")
        .min(1, "Invalid course ID")
        .max(2147483647, "Invalid course ID"),
});

export const updateBodyScheme = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Title cannot be empty")
        .max(64, "Invalid title"),
    content: z
        .array(z.record(z.string(), z.any())).or(z.string()).transform((val) => sanitizeJsonDeep(val)),
});