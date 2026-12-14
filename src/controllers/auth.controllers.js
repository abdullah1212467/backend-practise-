
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import logger  from "../configs/loger.js";
import {signupSchema, loginSchema} from "../validation/auth.validation.js";
import db from "../configs/database.js";
import { users } from "../model/user.model.js";
import { setCookie, clearCookie } from "../utility/cookie.js";
import { formatValidationError } from "../utility/formate.js";
// SIGNUP

export const signup = async (req, res) => {
    try {
        // Validate request body
        const validation = signupSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation Failed",
                details: formatValidationError(validation.error)
            });
        }

        const { name, email, password } = validation.data;

        // Check existing user
        const [existingUser] = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Insert user
        const [newUser] = await db
            .insert(users)
            .values({
                name,
                email,
                password: hashedPassword
            })
            .returning({
                id: users.id,
                name: users.name,
                email: users.email,
                role: users.role
            });

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: newUser.id,
                role: newUser.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "15m"
            }
        );

        // Set cookie
        setCookie(res, "accessToken", token);

        logger.info(`User registered successfully: ${email}`);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: newUser
        });

    } catch (error) {

        // Handle duplicate email constraint
        if (error.code === "23505" || error.cause?.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        logger.error("Signup Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



// LOGIN

export const login = async (req, res) => {
    try {
        // Validate request body
        const validation = loginSchema.safeParse(req.body);
        console.log("Validation Result:", validation); // Debugging l
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Validation Failed",
                details: formatValidationError(validation.error)
            });
        }
        const { email, password } = validation.data;

        // Find user
        const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "15m"
            }
        );

        // Set authentication cookie
        setCookie(res, "accessToken", token);

        logger.info(`User logged in successfully: ${email}`);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        logger.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



// LOGOUT

export const logout = async (req, res) => {
    try {
        // Clear authentication cookie
        clearCookie(res, "accessToken");

        logger.info("User logged out successfully");

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {
        logger.error("Logout Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

