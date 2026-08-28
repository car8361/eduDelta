import db from "../db.js";
import {QueryError, ResultSetHeader, RowDataPacket} from "mysql2";
import {ApiError} from "../Types/Errors.js";

interface getRow extends RowDataPacket {
    enrolled_at: string;
    id: number;
    creator_id: number;
    title: string;
    description: string;
}

export async function getCoursesByClassId(classId: number) {
    const [cmd] = await db.execute<getRow[]>(
        "SELECT cc.enrolled_at, c.id, c.creator_id, c.title, c.description FROM class_courses cc JOIN courses c ON cc.course_id = c.id WHERE cc.class_id = ?",
        [classId]
    );
    return cmd
}

export async function addCourse(classId: number, courseId: number, userId: number) {
    try {
        const [cmd] = await db.execute<ResultSetHeader>(
            "INSERT INTO class_courses (class_id, course_id, enrolled_by_user_id) VALUES (?, ?, ?)",
            [classId, courseId, userId]
        );
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;

        if (error.code === "ER_DUP_ENTRY") {
            throw new ApiError(409, "Class already enrolled in course");
        }

        throw err;
    }
}

export async function deleteCourse(classId: number, courseId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM class_courses WHERE class_id = ? AND course_id = ?",
        [classId, courseId]
    );
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Course not found");
    }
    return;
}