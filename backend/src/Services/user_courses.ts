import db from "../db.js";
import {ResultSetHeader, RowDataPacket} from "mysql2";
import {ApiError} from "../Types/Errors.js";

export async function enrollUser(courseId: number, userId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "INSERT INTO user_courses (course_id, user_id) VALUES (?, ?)",
        [courseId, userId],
    );
    return cmd.insertId;
}

export async function unenrollUser(courseId: number, userId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM user_courses WHERE course_id = ? AND user_id = ?",
        [courseId, userId],
    );
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "User not enrolled in couse");
    }
    return cmd.affectedRows > 0;
}

interface CountRow extends RowDataPacket {
    count: number;
}

export async function getEnrolledUsersCount(courseId: number) {
    const [cmd] = await db.execute<CountRow[]>(
        "SELECT COUNT(*) AS count FROM user_courses WHERE course_id = ?",
        [courseId]
    );
    return cmd[0]?.count ?? 0;
}