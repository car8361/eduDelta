import {Request, Response, NextFunction} from "express";
import {ResultSetHeader, RowDataPacket} from "mysql2";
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

export function isAuthenticated() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.session.userId) {
            res.status(401).send({message: "Not authorized", ok: false});
        }
        next();
    }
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
        next();
    }
}

export function isClassOwner() {
    return async (req: Request, res: Response, next: NextFunction) => {
        const classId = Number(req.params.classId);
        const userId = Number(req.session.userId);

        if (!userId) {
            return res.status(401).json({ message: "Nejste přihlášen", ok: false });
        }

        if (!classId || isNaN(classId)) {
            return res.status(400).json({ message: "Neplatné ID třídy", ok: false });
        }

        const [cmd] = await db.execute<RowDataPacket[]>(
            "SELECT teacher_id FROM classes WHERE id = ? LIMIT 1",
            [classId]
        );

        if (cmd.length === 0) {
            return res.status(404).json({message: "Class not found", ok: false});
        }

        if (userId !== cmd[0]?.teacher_id) {
            return res.status(403).json({message: "You don't have the permissions", ok: false});
        }

        next();
    }
}

export function isInvited() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.session.userId) {
            return res.status(401).json({message: "You are not authorized", ok: false});
        }
        const userId = Number(req.session.userId);
        if (!req.params.inviteId) {
            return res.status(400).json({message: "Missing invite ID", ok: false});
        }
        const inviteId = Number(req.params.inviteId);
        const [cmd] = await db.execute<RowDataPacket[]>(
            "SELECT invited_user_id FROM class_invites WHERE id = ? LIMIT 1",
            [inviteId]
        );
        if (cmd.length === 0) {
            return res.status(404).json({message: "Invalid invite ID", ok: false});
        }
        if (cmd[0]?.invited_user_id !== userId) {
            return res.status(403).json({message: "Forbidden", ok: false});
        }
        next();
    }
}

export function isClassMember() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.session.userId) {
            return res.status(401).json({message: "You are not authorized", ok: false});
        }
        if (!req.params.classId) {
            throw new Error("Invalid class ID");
        }
        const userId = Number(req.session.userId);
        const classId = Number(req.params.classId);
        const [cmd] = await db.execute<RowDataPacket[]>(
            "SELECT id FROM class_members WHERE user_id = ? AND class_id = ? LIMIT 1",
            [userId, classId]
        );
        if (cmd.length === 0) {
            return res.status(404).json({message: "User or class not found", ok: false});
        };
        next();
    }
}