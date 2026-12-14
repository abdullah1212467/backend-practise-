import aj from "../configs/arkjet.js";
import { slidingWindow } from "@arcjet/node";

const securityMiddleware = async (req, res, next) => {
    try {
        // Define limits according to user role
        const limits = {
            guest: 5,
            user: 15,
            admin: 30,
        };

        // Identify authenticated user
        const isAuthenticated = Boolean(req.user?.id);

        const role =
            isAuthenticated && limits[req.user.role] !== undefined
                ? req.user.role
                : "guest";

        const maxRequests = limits[role];

        // Create dynamic sliding window rule
        const rateLimitRule = slidingWindow({
            mode: "LIVE",
            interval: 10,
            max: maxRequests,

            // Track authenticated users separately
            characteristics: isAuthenticated ? ["userId"] : ["ip.src"],
        });

        // Apply Arcjet protection
        const decision = await aj.withRule(rateLimitRule).protect(req, {
            ...(isAuthenticated && {
                userId: String(req.user.id),
            }),
        });

        // Handle Arcjet errors
        if (decision.isErrored()) {
            console.error("Arcjet conclusion:", decision.conclusion);
            console.error("Arcjet reason:", decision.reason);

            for (const result of decision.results) {
                console.error("Arcjet rule result:", result);
                console.error("Rule error message:", result.message);
            }

            return res.status(503).json({
                success: false,
                message: "Security service temporarily unavailable",
            });
        }

        // Check denied requests
        if (decision.isDenied()) {
            if (decision.reason.isRateLimit()) {
                return res.status(429).json({
                    success: false,
                    message: "Too many requests. Please try again later.",
                });
            }

            return res.status(403).json({
                success: false,
                message: "Request blocked by security protection",
            });
        }

        // Allow request
        next();
    } catch (error) {
        console.error("Error in security middleware:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

export default securityMiddleware;
