import {RowDataPacket} from "mysql2";
import db from "../db.js";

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