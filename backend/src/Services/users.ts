import {ResultSetHeader, RowDataPacket} from "mysql2";
import db from "../db.js";
import {ApiError} from "../Types/Errors.js";

interface UserCoursesRow extends RowDataPacket {
    id: number;
    title: string;
    description: string;
}

export async function getUsersCourses(userId: number) {
    const [cmd] = await db.execute<UserCoursesRow[]>(
        "SELECT c.id, c.title, c.description FROM user_courses uc JOIN courses c ON uc.course_id = c.id WHERE uc.user_id = ?",
        [userId]
    );
    return cmd;
}

export async function deleteUser(userId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM users WHERE user_id = ?",
        [userId]
    )
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Could not find user");
    }
    return cmd.affectedRows > 0;
}