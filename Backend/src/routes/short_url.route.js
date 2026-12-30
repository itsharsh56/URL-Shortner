import express from "express"
import { createShortUrl } from "../controllers/short_url.controller.js"
import { authMiddleware } from "../middleware/auth.middleware.js"

const router = express.Router()

router.post("/", authMiddleware, createShortUrl)

export default router