import express from "express";
import logger from "./configs/loger.js";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.route.js";
import securityMiddleware from "./middlewers/security.middlewere.js"
const app = express();


app.use(helmet());
app.use(express.json())
app.use(express.urlencoded({ extended:true}))
app.use(morgan(":method :url :status :response-time ms"));
app.use(cors())
app.use(cookieParser())
app.use(securityMiddleware);




app.use("/api/auth", authRouter);

// Health Check Route
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "healthy",
        message: "Server is running successfully",
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// API Status Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend API is running",
        timestamp: new Date().toISOString()
    });
});

export default app;
