import type { RequestHandler } from "express";
import { ZodError, type ZodTypeAny } from "zod";
import { HttpError } from "../utils/httpError";

export type RequestSchema = {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
};

export const validateRequest = (schema: RequestSchema): RequestHandler => {
  return (req, _res, next) => {
    try {
      if (schema.body) req.body = schema.body.parse(req.body);
      if (schema.query) req.query = schema.query.parse(req.query);
      if (schema.params) req.params = schema.params.parse(req.params);

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(new HttpError(400, "Request validation failed", err.flatten()));
        return;
      }

      next(err);
    }
  };
};
