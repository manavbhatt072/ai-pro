import type { ErrorRequestHandler } from "express";
import { HttpError } from "../utils/httpError";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const statusCode = err instanceof HttpError ? err.statusCode : 500;
  const message = err instanceof Error ? err.message : "Unexpected error";
  const details = err instanceof HttpError ? err.details : undefined;

  res.status(statusCode).json({
    error: {
      message,
      ...(details ? { details } : {}),
    },
  });
};
