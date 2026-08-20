import { z } from "zod"

export const createBodyScheme = z.object({
    classId: z.coerce.number()
        .int("Class ID must be an integer")
        .min(1, "Invalid class ID")
        .max(2147483647, "Invalid class ID"),
    invitedUserId: z.coerce.number()
        .int("User ID must be an integer")
        .min(1, "Invalid user ID")
        .max(2147483647, "Invalid user ID"),
})

export const idParamsScheme = z.object({
    inviteId: z.coerce.number()
        .int("Invite ID must be an integer")
        .min(1, "Invalid invite ID")
        .max(2147483647, "Invalid invite ID"),
})