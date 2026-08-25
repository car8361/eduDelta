import db from "../db.js";
import {QueryError, ResultSetHeader, RowDataPacket} from "mysql2";
import {PoolConnection} from "mysql2/promise";
import { canAccessCourse } from "../Utils/coursePermissions.js";
import type { AccessControlParamsSQL } from "../Utils/coursePermissions.js";

type courseVisibility = "public" | "teacher_only" | "private";

export async function CreateCourse(creatorId: number, title: string, description: string, conn: PoolConnection | typeof db = db)  {
    try {
        const [cmd] = await conn.execute<ResultSetHeader>(
            "INSERT INTO courses (creator_id, title, description) VALUES (?, ?, ?)",
            [creatorId, title, description]
        )
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;

        if (error.code == "ER_NO_REFERENCED_ROW_2") {
            return null;
        }

        throw err;
    }
}

export async function CreateOwner(creatorId: number, courseId: number, conn: PoolConnection | typeof db = db) {
    try {
        const [cmd] = await conn.execute<ResultSetHeader>(
            "INSERT INTO course_collaborators (course_id, user_id, role) VALUES (?, ?, 'owner')",
            [courseId, creatorId]
        )
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return null;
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
        return null;
    }
    const { ccRole, uRole, cmRole, ...courseData } = courseRow;
    return courseData;
}

//visibility, course collaborator role, user role, class_members
//id, creator_id, title, description, visibility, created_at

export async function UpdateCourse(courseId: number, title: string, description: string, visibility: courseVisibility)  {
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE courses SET title = ?, description = ?, visibility = ? WHERE id = ?",
        [title, description, visibility, courseId]
    )
    return cmd.affectedRows > 0;
}

export async function DeleteCourse(courseId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM courses WHERE id = ?",
        [courseId]
    )
    return cmd.affectedRows > 0;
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