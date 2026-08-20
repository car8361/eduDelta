import db from "../db.js";
import {ResultSetHeader, RowDataPacket} from "mysql2";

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

export async function addCourse(classId: number, courseId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "INSERT INTO class_courses (class_id, course_id) VALUES (?, ?)",
        [classId, courseId]
    );
    return cmd.insertId;
}

export async function deleteCourse(classId: number, courseId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM class_courses WHERE class_id = ? AND course_id = ?",
        [classId, courseId]
    );
    return cmd.affectedRows > 0;
}