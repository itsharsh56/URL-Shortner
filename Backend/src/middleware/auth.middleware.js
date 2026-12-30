import { findUserById } from "../dao/user.dao.js"
import { verifyToken } from "../utils/helper.js"

// app.js runs attachUser before the protected routes.
export const authMiddleware = (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" })
    next()
}
