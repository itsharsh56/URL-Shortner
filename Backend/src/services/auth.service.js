import { createUser, findUserByEmail, findUserByEmailByPassword } from "../dao/user.dao.js"
import { ConflictError, UnauthorizedError } from "../utils/errorHandler.js"
import { signToken } from "../utils/helper.js"
import { BadRequestError } from "../utils/errorHandler.js"

export const registerUser = async (name, email, password) => {
    if (
        typeof password !== "string" ||
        password.length < 12 ||
        Buffer.byteLength(password) > 72
    ) {
        throw new BadRequestError(
            "Password must contain at least 12 characters and at most 72 bytes"
        )
    }

    if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
        throw new BadRequestError("Enter a valid name")
    }

    if (typeof email !== "string" || !email.trim()) {
        throw new BadRequestError("Email is required")
    }

    name = name.trim()
    email = email.trim().toLowerCase()

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(email)) {
        throw new BadRequestError("Invalid email address")
    }
    const user = await findUserByEmail(email)
    if (user) throw new ConflictError("User already exists")
    const newUser = await createUser(name, email, password)
    const token = await signToken({ id: newUser._id })
    return { token, user: newUser }
}

export const loginUser = async (email, password) => {
    const user = await findUserByEmailByPassword(email)
    if (!user) throw new UnauthorizedError("Invalid email or password")

    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) throw new UnauthorizedError("Invalid email or password")
    const token = signToken({ id: user._id, version: user.sessionVersion })
    return { token, user }
}
