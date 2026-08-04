import {Request, Response, NextFunction} from "express";
import {RowDataPacket} from "mysql2";
import db from "./db.js";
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

export function hasCreatorRole() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.session.userId) {
            return res.status(401).json({message: "You are not authorized"});
        }
        const id = req.session.userId;
        const [cmd] = await db.execute<RowDataPacket[]>(
            "SELECT role FROM users WHERE id = ? AND role IN ('creator', 'admin', 'superadmin')",
            [id]
        )
        if (cmd.length === 0) {
            return res.status(403).json({message: "You are not authorized"});
        }
        next();
    }
}