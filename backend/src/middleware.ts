import {Request, Response, NextFunction} from "express";
import { ZodType } from "zod";

export function errorHandler(err : Error, req :Request, res : Response, next : NextFunction) {
    console.error(err);

    const statusCode = (err as any).statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(statusCode).json({
        error: message,
    });
}

export function validate(schema: ZodType) {
    return (req: Request, res: Response, next: NextFunction) : void => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            res.status(400).json({
                errors: result.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })),
            });
            return;
        }
        req.body = result.data;
        next();
    };
}