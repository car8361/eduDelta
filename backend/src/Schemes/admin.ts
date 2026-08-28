import { z } from "zod";
import { strictCleanContent } from "../Utils/sanitizeHtml.js";

const id = z.coerce.number().int().min(1).max(2147483647);
const reportStatus = z.enum(['pending', 'dismissed', 'resolved']);

export const userQueryScheme = z.object({
    username: z.string()
        .max(64)
        .optional(),
    role: z.enum(["student", "teacher", "admin", "superadmin"]).optional(),
})

export const deleteUserParamsScheme = z.object({
    userId: id,
})

export const courseQueryScheme = z.object({
    title: z.string()
        .max(64)
        .optional(),
})

export const deleteCourseParamsScheme = z.object({
    courseId: id,
})

export const reportsQueryScheme = z.object({
    status: reportStatus.optional(),
})

export const reportIdParamsScheme = z.object({
    reportId: id,
})

export const updateReportScheme = z.object({
    status: reportStatus,
    note: z.string().transform(strictCleanContent),
})

