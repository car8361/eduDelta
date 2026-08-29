import { z } from "zod";

export const registerBodyScheme = z.object({
    username: z
        .string()
        .trim()
        .min(3, "Username must be at least 3 characters long")
        .max(64, "Username length cannot be more than 64"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .max(64, "Password length cannot be more than 64")
        .regex(/[a-zA-Z]/, "Password must include at least 1 letter")
        .regex(/[0-9]/, "Password must include at least 1 number")
        .regex(/[^a-zA-Z0-9]/, "Password must include at least 1 symbol"),
    confirmPassword: z
        .string()
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
})

export const usernameBodyScheme = z.object({
    username: z.string().min(3, "Username must be at least 3 characters long"),
})

export const loginBodyScheme = z.object({
    username: z
        .string()
        .trim()
        .max(64, "Invalid username or password")
        .min(1, "Username is required"),
    password: z
        .string()
        .max(64, "Invalid username or password")
        .min(1, "Password is required"),
})
