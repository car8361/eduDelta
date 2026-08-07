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

export function isLoggedIn(req : Request, res : Response, next: NextFunction) : void {}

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

interface creatorId extends RowDataPacket {
    creator_id: number;
}

export function isOwner() {
    return async (req: Request, res: Response, next: NextFunction) => {
        const { courseId } = req.params;
        if (!courseId) { throw new Error("Course ID is required"); }
        const [cmd] = await db.execute<creatorId[]>(
            "SELECT creator_id FROM courses WHERE courseId = ? LIMIT 1",
            [courseId]
        )
        if (cmd.length === 0) {
            return res.status(404).json({message: "Course not found"});
        }
        if (cmd[0]?.creator_id !== req.session.userId ) {
            return res.status(403).json({message: "You are not authorized"});
        }
    }
}