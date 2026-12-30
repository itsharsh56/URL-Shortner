import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import connectDB from "./src/config/mongo.config.js";

import short_url from "./src/routes/short_url.route.js";
import user_routes from "./src/routes/user.routes.js";
import auth_routes from "./src/routes/auth.routes.js";

import {
    redirectFromShortUrl
} from "./src/controllers/short_url.controller.js";

import {
    errorHandler
} from "./src/utils/errorHandler.js";

import {
    attachUser
} from "./src/utils/attachUser.js";


const app = express();


// CORS Configuration

const frontendOrigin =
    process.env.FRONTEND_URL || "http://localhost:5173";

app.use(cors({
    origin: frontendOrigin,
    credentials: true
}));


// Check browser origins for requests that modify data

app.use((req, res, next) => {

    const origin = req.get("Origin");

    if (
        !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
        origin &&
        origin !== frontendOrigin
    ) {
        return res.status(403).json({
            message: "Origin not allowed"
        });
    }

    next();
});


// Middleware

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

app.use(cookieParser());


// Health Check

app.get("/api/health", (req, res) => {

    res.status(200).json({
        success: true,
        message: "URL Shortener API is running"
    });

});


// Attach authenticated user

app.use(attachUser);


// API Routes

app.use("/api/user", user_routes);

app.use("/api/auth", auth_routes);

app.use("/api/create", short_url);


// Redirect Short URL

app.get("/:id", redirectFromShortUrl);


// Error Handling

app.use(errorHandler);


// Server Configuration

const PORT = process.env.PORT || 3000;

const startServer = async () => {

    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {

        console.log(`Server running on port ${PORT}`);

    });
};

startServer();