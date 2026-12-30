import express from "express"
import { getAllUserUrls } from "../controllers/user.controller.js"
import { authMiddleware } from "../middleware/auth.middleware.js"
import { updateProfile, changePassword } from "../controllers/profile.controller.js"

const router = express.Router()

router.post("/urls",authMiddleware, getAllUserUrls)

router.patch("/profile", authMiddleware, updateProfile)
router.patch("/password", authMiddleware, changePassword)

export default router
