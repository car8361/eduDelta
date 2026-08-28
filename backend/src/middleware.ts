import {Request, Response, NextFunction} from "express";
import {ResultSetHeader, RowDataPacket} from "mysql2";
import db from "./db.js";
import config from "./config.js";
import {ZodError, ZodType} from "zod";
import type { courseRole, userRole } from "./Types/userTypes.js";
import {ApiError} from "./Types/Errors.js";

export function errorHandler(err : Error, req :Request, res : Response, next : NextFunction) {
    if (err instanceof ApiError) {
        return res.status(err.code).json(err.toResponse());
    }
    if (err instanceof ZodError) {
        return res.status(400)
            .json({
                ok: false,
                message: "Input validation failed",
                details: err.issues.map(i => ({
                    path: i.path.join("."),
                    message: i.message,
                }))
            })
    }

    req.log.error({error: err, message: err.message});

    res.status(500).json({
        ok: false,
        error: config.PRODUCTION ? "Internal Server Error" : err.message,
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

            if (schemas.body) {
                req.body = await schemas.body.parseAsync(req.body);
            }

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

        const [rows] = await db.query<RowDataPacket[]>(
            "SELECT role FROM course_collaborators WHERE course_id = ? AND user_id = ? AND role IN (?) LIMIT 1",
            [courseId, userId, allowedRoles]
        );

        if (rows.length === 0) {
            return res.status(403).json({message: "You are not authorized", ok: false});
        }

        next();
    }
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

const userRoles : Record<userRole, userRole[]> = {
    superadmin: ["superadmin"],
    admin: ["superadmin", "admin"],
    teacher: ["superadmin", "admin", "teacher"],
    student: ["superadmin", "admin", "teacher", "student"]
}

export function isUserRole(role: userRole) {
    return async (req: Request, res: Response, next: NextFunction) => {
        const userId = Number(req.session.userId);
        if (!userId) {
            return res.status(401).json({message: "You are not authorized", ok: false});
        }
        const roles = userRoles[role];
        const [cmd] = await db.query<RowDataPacket[]>(
            "SELECT role FROM users WHERE id = ? AND role IN (?) LIMIT 1",
            [userId, roles]
        )
        if (cmd.length === 0 || !cmd[0]) {
            return res.status(403).json({message: "You are not authorised", ok: false});
        }
        next();
    }
}