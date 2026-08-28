import db from "../db.js";
import {QueryError, ResultSetHeader, RowDataPacket} from "mysql2";
import { withTransaction } from "../db.js";
import {ApiError} from "../Types/Errors.js";

export async function createClass(creatorId: number, name: string) {
    const classId = await withTransaction(async (conn) => {
        try {
            const [cmd] = await db.execute<ResultSetHeader>(
                "INSERT INTO classes (creator_id, name) VALUES (?, ?)",
                [creatorId, name],
            )
            const id = cmd.insertId;

            await db.execute(
                "INSERT INTO class_members (class_id, user_id, role) VALUES (?, ?, 'teacher')",
                [id, creatorId]
            );
            return id;
        } catch (err) {
            const error = err as QueryError;
            if (error.code === "ER_NO_REFERENCED_ROW2") {
                throw new ApiError(404, "Invalid creator ID");
            }
            throw err;
        }
    })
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

export async function getClassInfoById(classId: number) {
    const [[classRow], [teachersRow]] = await Promise.all([
        db.execute<classRow[]>("SELECT id, name FROM classes WHERE id = ? LIMIT 1", [classId]),
        db.execute<teacherRow[]>("SELECT u.username FROM class_members m JOIN users u ON u.id = m.user_id WHERE m.role = 'teacher' AND m.class_id = ?", [classId])
    ]);
    if (!classRow[0]) {
        throw new ApiError(404, "Class not found");
    }
    return { ...classRow[0], teachers: teachersRow.map(t => t.username)};
}

export async function updateClass(classId: number, name: string) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE classes SET name = ? WHERE id = ?",
        [name, classId]
    )
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Class not found");
    }
    return;
}

export async function deleteClass(classId: number   ) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM classes WHERE id = ?",
        [classId]
    )
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Class not found");
    }
    return;
}