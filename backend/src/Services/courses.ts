import db from "../db.js";
import {QueryError, ResultSetHeader, RowDataPacket} from "mysql2";
import {NextFunction} from "express";

export async function CreateCourse(creatorId: number, title: string, description: string)  {
    try {
        const [cmd] = await db.execute<ResultSetHeader>(
            "INSERT INTO courses (creator_id, title, description) VALUES (?, ?, ?)",
            [creatorId, title, description]
        )
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;

        if (error.code == "ER_NO_REFERENCED_ROW_2") {
            throw new Error("Creator does not exist")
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
        "SELECT id, title, description, creator_id, created_at FROM courses WHERE visibility = 'public' ORDER BY created_at"
    )
    return cmd;
}

export async function GetCourseById(courseId: number) {
    const [cmd] = await db.execute<CourseRow[]>(
        "SELECT id, title, description, creator_id, created_at FROM courses WHERE course_id = ? LIMIT 1",
    )
    return cmd;
}

export async function UpdateCourseInfo(courseId: number, title: string, description: string)  {
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE courses SET title = ?, description = ? WHERE id = ?",
        [title, description, courseId]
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