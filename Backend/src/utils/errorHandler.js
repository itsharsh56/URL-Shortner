export const errorHandler = (err, req, res, next) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    }

    console.error(err);
    res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
};

// Custom Error Classes :- used for creating specific error types that can be thrown and caught in the application. 
// These classes extend the built-in Error class and provide additional properties like statusCode and isOperational to help with error handling and logging.
export class AppError extends Error {
    statusCode;
    isOperational;

    constructor(message, statusCode = 500, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Error.captureStackTrace(this, this.constructor);
    }
}

//some common error cases that can be used throughout the application to throw specific errors when certain conditions are met.

export class NotFoundError extends AppError {
    constructor(message = "Resource not found") {
        super(message, 404);
    }
}

export class ConflictError extends AppError {
    constructor(message = "Conflict occurred") {
        super(message, 409);
    }
}

export class BadRequestError extends AppError {
    constructor(message = "Bad request") {
        super(message, 400);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = "Unauthorized") {
        super(message, 401);
    }
}