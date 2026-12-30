import express from "express";
import dotenv from "dotenv";
import connectDB from "../Backend/src/config/mongo.config.js";
import short_url from "./src/routes/short_url.route.js";
import user_routes from "./src/routes/user.routes.js"
import auth_routes from "./src/routes/auth.routes.js";
import { redirectFromShortUrl } from "./src/controllers/short_url.controller.js";
import { errorHandler } from "./src/utils/errorHandler.js";
import cors from "cors";
import { attachUser } from "./src/utils/attachUser.js";
import cookieParser from "cookie-parser"
import "dotenv/config";

const app = express();

app.use(cors({
    origin: "http://localhost:5173", // allow requests from the frontend domain
    credentials: true // Allow credentials (cookies) to be sent
}));

dotenv.config("./.env");

// they both are used for parsing or taking data from the body of the request.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())

// app.get("/", (req, res) => {
//     res.send("Hello, World!");
// });

app.use(attachUser);

// user routes
app.use("/api/user",user_routes)

//auth routes
app.use("/api/auth", auth_routes);

// POST -> Create short URL
app.use("/api/create", short_url);

// GET -> redirection
app.get("/:id", redirectFromShortUrl);

// Error handling 
app.use(errorHandler);


const PORT = process.env.PORT || 3000

const startServer = async () => {
    await connectDB()

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })
}

startServer()


