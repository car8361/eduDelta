import { z } from "zod";
import {NextFunction} from "express";

export const registerBodyScheme = z.object({
    username: z
            .string()
            .min(3, "Usernname must be at least 3 characters long"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .regex(/[a-zA-Z]/, "Password must include at least 1 letter")
        .regex(/[0-9]/, "Password must include at least 1 number")
        .regex(/[^a-zA-Z0-9]/, "Password must include at least 1 symbol"),
    passwordConfirm: z
        .string()
}).refine((data) => data.password === data.passwordConfirm, {
    message: "Passwords don't match",
    path: ["passwordConfirm"],
})

export const loginBodyScheme = z.object({
    username: z
        .string(),
    password: z
        .string(),
})
