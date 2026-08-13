import httpStatus from "http-status";
import { Prisma } from "../../../generated/prisma/client";
const globalErrorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
    let success = false;
    let message = err.message || "Something went wrong!";
    let error = err;
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
            message = "duplicate key error";
            statusCode = httpStatus.CONFLICT;
        }
        if (err.code === "P1000") {
            message = "Authentication failed at database server";
            statusCode = httpStatus.BAD_GATEWAY;
        }
        if (err.code === "P2003") {
            message = "Foreign key constrain failed";
            statusCode = httpStatus.BAD_REQUEST;
        }
    }
    else if (err instanceof Prisma.PrismaClientValidationError) {
        message = "Validation error";
        error = err.message;
        statusCode = httpStatus.BAD_REQUEST;
    }
    else if (err instanceof Prisma.PrismaClientUnknownRequestError) {
        message = "Unknown prisma error occured";
        statusCode = httpStatus.BAD_REQUEST;
        error = err.message;
    }
    else if (err instanceof Prisma.PrismaClientInitializationError) {
        message = "Prisma client failed to initialize";
        statusCode = httpStatus.BAD_REQUEST;
        error = err.message;
    }
    res.status(statusCode).json({
        statusCode,
        success,
        message,
        error,
    });
};
export default globalErrorHandler;
