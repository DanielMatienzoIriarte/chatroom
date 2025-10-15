import { ErrorRequestHandler } from "express";
import ApiError from "../utils/api-error";
import StatusCodes from "http-status-codes";

export const errorConverter: ErrorRequestHandler = (err, req, res, next) => {
    let error = err;
    if (!(error instanceof ApiError)) {
        const statusCode =
            error.statusCode ||
            (error instanceof Error
                ? StatusCodes.BAD_REQUEST // Bad Request
                : StatusCodes.INTERNAL_SERVER_ERROR); // Internal Server Error
        const message =
            error.message ||
            (statusCode === StatusCodes.BAD_REQUEST ? "Bad Request" : "Internal Server Error");
        error = new ApiError(statusCode, message, false, err.stack.toString());
    }
    next(error);
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    let { statusCode, message } = err;
    if (process.env.NODE_ENV === "production" && !err.isOperational) {
        statusCode = StatusCodes.INTERNAL_SERVER_ERROR; // Internal Server Error
        message = "Internal Server Error";
    }

    res.locals.errorMessage = err.message;

    const response = {
        code: statusCode,
        message,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    };

    if (process.env.NODE_ENV === "development") {
        console.error(err);
    }

    res.status(statusCode).json(response);
    next();
};
