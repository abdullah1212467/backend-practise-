import { z } from "zod";

export const signupSchema = z.object({
    name: z
        .string()
        .min(3)
        .trim()
        .max(50, "Name must be less than 50 characters"),

    email: z.email("Invalid email address"),

    password: z.string().min(8, "Password must be at least 8 characters"),

    role: z.enum(["user", "admin"]).default("user"),
});

export const loginSchema = z.object({
    email: z.email().toLowerCase(),

    password: z.string().min(8),
});
