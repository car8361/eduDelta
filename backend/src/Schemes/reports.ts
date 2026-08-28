import { z } from "zod";
import { targetTypes, reasonTypes } from "../Types/reportTypes.js";
import { strictCleanContent } from "../Utils/sanitizeHtml.js";

export const reportBodyScheme = z.object({
    targetType: z.enum(targetTypes),
    targetId: z.coerce.number()
        .int("Target ID must be an integer")
        .min(1, "Invalid target ID")
        .max(2147483647, "Invalid target ID"),
    reason: z.enum(reasonTypes),
    description: z.string()
        .max(500, "Description too long")
        .transform(strictCleanContent)
})