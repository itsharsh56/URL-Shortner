import { findUserById } from "../dao/user.dao.js"
import { verifyToken } from "./helper.js"

export const attachUser = async (req, res, next) => {
    const token = req.cookies.accessToken
    if (!token) return next()

    let payload
    try {
        payload = verifyToken(token)
    } catch {
        return next()
    }

    const user = await findUserById(payload.id)
    // Tokens issued before session versioning belong to version zero.
    if (user && user.sessionVersion === (payload.version ?? 0)) req.user = user
    next()
}
