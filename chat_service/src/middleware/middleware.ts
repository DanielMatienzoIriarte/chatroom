import { ErrorRequestHandler, NextFunction, Response } from "express";
import config from "../config/config";
import { AuthRequest, TokenPayload } from "../utils/interfaces";
import ApiError from "../utils/api_error";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";

class Middleware {
    jwtSecret = config.JWT_SECRET as string;

    authMiddleware = async (
        request: AuthRequest,
        response: Response,
        next: NextFunction
    ) => {
        const authHeader = request.headers.authorization;

        if (!authHeader) {
            return next(new ApiError(StatusCodes.UNAUTHORIZED, 'Missing authorization header'));
        }

        const [, token] = authHeader.split(' ');
        try {
            const decoded = jwt.verify(token, this.jwtSecret) as TokenPayload;

            request.user = {
                _id: decoded.id,
                email: decoded.email,
                createdAt: new Date(decoded.iat * 1000),
                updatedAt: new Date(decoded.exp * 1000),
                name: decoded.name,
                password: "",
            };

            return next();
        } catch (error: any) {
            console.error(error);
            return next(new ApiError(StatusCodes.UNAUTHORIZED, 'Invalid Token'));
        }
    };

    errorConverter: ErrorRequestHandler = (err, req, res, next) => {
        let error = err;
        if (!(error instanceof ApiError)) {
            const statusCode =
                error.statusCode ||
                (error instanceof Error
                    ? StatusCodes.BAD_REQUEST
                    : StatusCodes.INTERNAL_SERVER_ERROR);
            const message =
                error.message ||
                (statusCode === StatusCodes.BAD_REQUEST ? "Bad Request" : "Internal Server Error");

            error = new ApiError(statusCode, message, false, err.stack.toString());
        }
        next(error);
    };

    errorHandler: ErrorRequestHandler = (err, req, res, next) => {
        let { statusCode, message } = err;
        if (process.env.NODE_ENV === "production" && !err.isOperational) {
            statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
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
}

export default Middleware; 