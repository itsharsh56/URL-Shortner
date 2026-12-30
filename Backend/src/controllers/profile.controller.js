import User from "../models/user.model.js"
import { BadRequestError, UnauthorizedError } from "../utils/errorHandler.js"
import { cookieOptions } from "../config/config.js"

export async function updateProfile(req, res) {
    const name = req.body?.name
    if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
        throw new BadRequestError("Enter a name between 1 and 80 characters.")
    }
    req.user.name = name.trim()
    await req.user.save()
    res.json({ user: req.user })
}

export async function changePassword(req, res) {
    const { currentPassword, newPassword } = req.body ?? {}
    if (typeof currentPassword !== "string" || !currentPassword ||
        typeof newPassword !== "string" || newPassword.length < 12 ||
        Buffer.byteLength(newPassword) > 72) {
        throw new BadRequestError("Enter your current password and a new password of at least 12 characters, up to 72 bytes.")
    }

    const user = await User.findById(req.user._id).select("+password")
    if (!user || user.sessionVersion !== req.user.sessionVersion) throw new UnauthorizedError()
    if (!await user.comparePassword(currentPassword)) {
        throw new BadRequestError("Your current password is incorrect.")
    }
    if (await user.comparePassword(newPassword)) {
        throw new BadRequestError("Choose a different password.")
    }

    // Reject a concurrent change and let the model's save hook hash the password.
    user.$where = { password: user.password }
    user.password = newPassword
    user.sessionVersion += 1
    await user.save()
    res.clearCookie("accessToken", cookieOptions).sendStatus(204)
}
