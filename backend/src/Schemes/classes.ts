import { z } from "zod";
import {strictCleanContent} from "../Utils/sanitizeHtml.js";

export const idParamsScheme = z.object({
    classId: z.coerce.number()
        .int("Class ID must be an integer")
        .min(1, "Invalid class id")
        .max(2147483647, "Invalid class ID"),
});

export const classNameScheme = z.object({
    name: z.string()
        .trim()
        .min(2, "Class name must be at least 2 characters long")
        .max(64, "Class name length cannot be more than 64"),
});