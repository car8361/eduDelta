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
            return res.status(401).json({message: "You are not authorized", ok: false});
        }
        const id = req.session.userId;
        const [cmd] = await db.execute<RowDataPacket[]>(
            "SELECT role FROM users WHERE id = ? AND role IN ('teacher', 'admin', 'superadmin')",
            [id]
        )
        if (cmd.length === 0) {
            return res.status(403).json({message: "You are not authorized", ok: false});
        }
        next();
    }
}

interface ownershipCheckRow extends RowDataPacket {
    creator_id: number;
}

type courseRole = "owner" | "editor" | "tester";

const role_permissions: Record<courseRole, courseRole[]> = {
    owner: ["owner"],
    editor: ["owner", "editor"],
    tester: ["owner", "editor", "tester"],
}

type courseIdExtractor = (req: Request) => number | Promise<number | null> | null;

function hasCoursePerms(requiredRole: courseRole, getCourseId: courseIdExtractor) {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.session.userId) {
            return res.status(401).send({message: "You are not authorized", ok: false});
        }

        const userId = Number(req.session.userId);
        const courseId = await getCourseId(req);

        if (!courseId || isNaN(courseId)) {
            return res.status(400).json({message: "Invalid or missing course id", ok: false});
        }

        const allowedRoles = role_permissions[requiredRole];

        const [rows] = await db.execute<RowDataPacket[]>(
            "SELECT role FROM course_collaborators WHERE course_id = ? AND user_id = ? AND role IN (?) LIMIT 1",
            [courseId, userId, allowedRoles]
        );

        if (rows.length === 0) {
            return res.status(403).json({message: "You are not authorized", ok: false});
        }

        next();
    }
}

export function hasCoursePermsByParam(role: courseRole) {
    return hasCoursePerms(role, req => Number(req.params.courseId));
}

export function hasCoursePermsByBody(role: courseRole) {
    return hasCoursePerms(role, req => Number(req.body.courseId));
}

export function hasCoursePermsByChapterParam(role: courseRole) {
    return hasCoursePerms(role, async (req) => {
        const chapterId = Number(req.params.chapterId);
        if (!chapterId || isNaN(chapterId)) return null;

        const [rows] = await db.execute<RowDataPacket[]>(
            "SELECT course_id FROM chapters WHERE id = ? LIMIT 1",
            [chapterId]
        );

        return rows[0]?.course_id ?? null;
    });
}

export function isClassTeacher() {
    return async (req: Request, res: Response, next: NextFunction) => {
        const classId = Number(req.params.classId);
        const userId = Number(req.session.userId);

        if (!userId) {
            return res.status(401).json({ message: "You're not logged in", ok: false });
        }

        const [cmd] = await db.execute<RowDataPacket[]>(
            "SELECT role FROM class_members WHERE class_id = ? AND user_id = ? LIMIT 1",
            [classId, userId]
        );

        if (cmd.length === 0 || !cmd[0]) {
            return res.status(404).json({message: "User not in class", ok: false});
        }

        if (cmd[0].role !== "teacher") {
            return res.status(403).json({message: "User doesn't have permissions", ok: false});
        }

        next();
    }
}

interface invitedRow extends RowDataPacket {
    invited_user_id: number;
    class_id: number;
}

export function isInvited() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.session.userId) {
            return res.status(401).json({message: "You are not authorized", ok: false});
        }
        const userId = Number(req.session.userId);
        const inviteId = Number(req.params.inviteId);
        const [cmd] = await db.execute<invitedRow[]>(
            "SELECT invited_user_id, class_id FROM class_invites WHERE id = ? LIMIT 1",
            [inviteId]
        );
        if (cmd.length === 0) {
            return res.status(404).json({message: "Invalid invite ID", ok: false});
        }
        if (cmd[0]?.invited_user_id !== userId) {
            return res.status(403).json({message: "Forbidden", ok: false});
        }
        req.invite = { classId: cmd[0].class_id };
        next();
    }
}

export function isClassMember() {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.session.userId) {
            return res.status(401).json({message: "You are not authorized", ok: false});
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

const roleArray = ["owner", "editor", "tester"];

export function isCourseRole(role: "owner" | "editor" | "tester") {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (!req.session.userId) {
            return res.status(401).json({message: "You are not authorized", ok: false});
        }
        const userId = Number(req.session.userId);
        const courseId = Number(req.params.courseId);
        const [cmd] = await db.execute<RowDataPacket[]>(
            "SELECT role FROM course_collaborators WHERE user_id = ? AND course_id = ? LIMIT 1",
            [userId, courseId]
        )
        if (cmd.length === 0 || !cmd[0]) {
            return res.status(404).json({message: "User doesn't have permissions in course", ok: false});
        }
        const index = roleArray.indexOf(role);
        const dbIndex = roleArray.indexOf(cmd[0].role);
        if (dbIndex === -1 || dbIndex > index) {
            return res.status(403).json({message: "You are not authorized", ok: false});
        }
        next();
    }
}