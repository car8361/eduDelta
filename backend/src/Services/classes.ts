import db from "../db.js";
import {ResultSetHeader, RowDataPacket} from "mysql2";

export async function createClass(creatorId: number, name: string) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "INSERT INTO classes (creator_id, name) VALUES (?, ?)",
        [creatorId, name],
    )
    const classId = cmd.insertId;

    await db.execute(
        "INSERT INTO class_members (class_id, user_id, role) VALUES (?, ?, 'teacher')",
        [classId, creatorId]
    );

    return classId;
}

interface classRow extends RowDataPacket {
    id: number,
    name: string,
}

export async function getClassesByTeacherId(teacherId: number) {
    const [cmd] = await db.execute<classRow[]>(
        "SELECT c.id, c.name FROM class_members m JOIN classes c ON m.class_id = c.id WHERE m.user_id = ? AND m.role = 'teacher'",
        [teacherId]
    )
    return cmd;
}

interface teacherRow extends RowDataPacket {
    username: string;
}

export async function getClassById(classId: number) {
    const [cmd] = await db.execute<classRow[]>(
        "SELECT id, name FROM classes WHERE id = ?",
        [classId]
    )
    if (cmd.length === 0) {
        return null;
    }
    const [teachers] = await db.execute<teacherRow[]>(
        "SELECT u.username FROM class_members m JOIN users u ON u.id = m.user_id WHERE m.role = 'teacher' AND m.class_id = ?",
        [classId]
    )
    return { ...cmd[0], teachers };
}

export async function updateClass(classId: number, name: string) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE classes SET name = ? WHERE id = ?",
        [name, classId]
    )
    return cmd.affectedRows > 0;
}

export async function deleteClass(classId: number   ) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM classes WHERE id = ?",
        [classId]
    )
    return cmd.affectedRows > 0;
}