import db, { withTransaction } from "../db.js";
import {QueryError, ResultSetHeader, RowDataPacket} from "mysql2";
import {PoolConnection} from "mysql2/promise";
import { canAccessCourse } from "../Utils/coursePermissions.js";
import type { AccessControlParamsSQL } from "../Utils/coursePermissions.js";
import type { courseVisibility } from "../Types/userTypes.js";
import {ApiError} from "../Types/Errors.js";

interface CreateResult {
    courseId: number;
    memberId: number;
}

export async function SafeCreateCourse(userId: number, title: string, description: string) : Promise<CreateResult> {
    return await withTransaction(async (conn) : Promise<CreateResult> => {
        const cId = await CreateCourse(userId, title, description, conn);
        const mId = await CreateOwner(userId, cId, conn);
        return { courseId: cId, memberId: mId };
    })
}

async function CreateCourse(creatorId: number, title: string, description: string, conn: PoolConnection | typeof db = db)  {
    try {
        const [cmd] = await conn.execute<ResultSetHeader>(
            "INSERT INTO courses (creator_id, title, description) VALUES (?, ?, ?)",
            [creatorId, title, description]
        )
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            throw new ApiError(409, "Invalid creator ID");
        }

        throw err;
    }
}

async function CreateOwner(creatorId: number, courseId: number, conn: PoolConnection | typeof db = db) {
    try {
        const [cmd] = await conn.execute<ResultSetHeader>(
            "INSERT INTO course_collaborators (course_id, user_id, role) VALUES (?, ?, 'owner')",
            [courseId, creatorId]
        )
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            throw new ApiError(409, "Invalid course or user ID");
        }

        throw err;
    }
}

interface CourseRow extends RowDataPacket {
    id: number;
    title: string;
    description: string;
    creator_id: number;
    created_at: string;
}

export async function GetCourses() {
    const [cmd] = await db.execute<CourseRow[]>(
        "SELECT id, title, description, creator_id, created_at FROM courses WHERE visibility != 'private' ORDER BY title"
    )
    return cmd;
}

interface CourseByIdReturn {
    id: number;
    creator_id: number;
    title: string;
    description: string;
    visibility: "public" | "teacher_only" | "private";
    created_at: string;
}

type CourseByIdRow = CourseByIdReturn & AccessControlParamsSQL;

export async function GetCourseById(courseId: number, userId: number) {
    const [cmd] = await db.execute<CourseByIdRow[]>(
        `SELECT
             c.visibility,
             cc.role AS ccRole,
             u.role AS uRole,
             cm.role AS cmRole,
             c.id,
             c.creator_id,
             c.title,
             c.description,
             c.created_at
             FROM courses c
             LEFT JOIN course_collaborators cc
             ON cc.course_id = c.id AND cc.user_id = ?
             LEFT JOIN users u
             ON u.id = ?
             LEFT JOIN class_courses clc
             ON clc.course_id = c.id
             LEFT JOIN class_members cm
             ON cm.class_id = clc.class_id AND cm.user_id = ?
             WHERE c.id = ?
             LIMIT 1;`,
        [userId, userId, userId, courseId]
    )

    const courseRow = cmd[0];

    if (!courseRow || !canAccessCourse(courseRow)) {
        throw new ApiError(404, "Invalid course");
    }
    const { ccRole, uRole, cmRole, ...courseData } = courseRow;
    return courseData;
}

//visibility, course collaborator role, user role, class_members
//id, creator_id, title, description, visibility, created_at

export async function UpdateCourse(courseId: number, title: string, description: string, visibility: courseVisibility)  {
    try {
        const [cmd] = await db.execute<ResultSetHeader>(
            "UPDATE courses SET title = ?, description = ?, visibility = ? WHERE id = ?",
            [title, description, visibility, courseId]
        )
        return cmd.affectedRows > 0;
    } catch (err) {
        const error = err as QueryError;
        if (error.code === "ER_DUP_ENTRY") {
            throw new ApiError(409, "Course with this name is taken");
        }
        throw err;
    }
}

export async function DeleteCourse(courseId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM courses WHERE id = ?",
        [courseId]
    )
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Course not found");
    }
    return;
}

interface ownerCourseRow extends RowDataPacket {
    id: number;
    creator_id: number;
    title: string;
    description: string;
    visibility: courseVisibility;
    created_at: string;
}

export async function GetCoursesByUserId(userId: number) {
    const [cmd] = await db.execute<ownerCourseRow[]>(
        "SELECT c.id, c.creator_id, c.title, c.description, c.visibility, c.created_at FROM course_collaborators cc JOIN courses c ON cc.course_id = c.id WHERE cc.user_id = ?",
        [userId]
    )
    return cmd;
}