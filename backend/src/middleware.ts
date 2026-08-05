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

interface ValidationSchemas {
    params?: ZodType;
    body?: ZodType;
    query?: ZodType;
}

export function validate(schemas: ValidationSchemas) {
    return async (req: Request, res: Response, next: NextFunction) : Promise<void> => {
        try {
            if (schemas.params) {
                req.params = (await schemas.params.parseAsync(req.params)) as typeof req.params;
            }

            // Validace req.body (pokud je schéma předané)
            if (schemas.body) {
                req.body = await schemas.body.parseAsync(req.body);
            }

            // Validace req.query (pokud je schéma předané)
            if (schemas.query) {
                req.query = (await schemas.query.parseAsync(req.query)) as typeof req.query;
            }

            next();
        } catch (err) {
            next(err);
        }
    };
}

export function hasTeacherRole() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.session.userId) {
            return res.status(401).json({message: "You are not authorized"});
        }
        const id = req.session.userId;
        const [cmd] = await db.execute<RowDataPacket[]>(
            "SELECT role FROM users WHERE id = ? AND role IN ('teacher', 'admin', 'superadmin')",
            [id]
        )
        if (cmd.length === 0) {
            return res.status(403).json({message: "You are not authorized"});
        }
        next();
    }
}