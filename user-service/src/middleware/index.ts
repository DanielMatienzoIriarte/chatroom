import { ErrorRequestHandler, Request, Response } from "express";
import ApiError from "../utils/api-error";
import { StatusCodes } from 'http-status-codes';

/**
 * It checks if the error is an instance of ApiError and
 * if not, creates a new ApiError instance with relevant details.
 * @param err 
 * @param request: Request
 * @param response: Response
 * @param next 
 */
export const errorConverter: ErrorRequestHandler = (err, request: Request, response: Response, next) => {
    let error = err;
    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode ||
            (error instanceof Error ? StatusCodes.BAD_REQUEST : StatusCodes.INTERNAL_SERVER_ERROR);
        const message = error.message ||
            (statusCode === StatusCodes.BAD_REQUEST ? 'Bad Request': 'Internal Server Error');
        error = new ApiError(statusCode, message, false, err.stack.toString());
    }

    next(error);
};

/**
 * It sets the appropriate status code and message for non-operational errors in production.
 * @param error 
 * @param request: Request
 * @param resp: Response
 * @param next 
 */
export const errorHandler: ErrorRequestHandler = (error, request: Request, resp: Response, next) => {
    let { statusCode, message } = error;

    if (process.env.NODE_ENV === 'production' && !error.isOperational) {
        statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
        message = 'Internal Server Error'
    }

    resp.locals.errorMessage = error.message;

    const response = {
        code: statusCode,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    };

    if (process.env.NODE_ENV === 'development') {
        console.error(error);
    }

    resp.status(statusCode).json(response);
    next();
};
