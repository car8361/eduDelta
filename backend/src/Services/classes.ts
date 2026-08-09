import db from "../db.js";
import {ResultSetHeader, RowDataPacket} from "mysql2";

export async function createClass(teacherId: number, name: string) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "INSERT INTO classes (teacher_id, name) VALUES (?, ?)",
        [teacherId, name],
    )
    return cmd.insertId;
}

interface classesRow extends RowDataPacket {
    id: number,
    name: string,
}

export async function getClassesByTeacherId(teacherId: number) {
    const [cmd] = await db.execute<classesRow[]>(
        "SELECT id, name FROM classes WHERE teacher_id = ?",
        [teacherId]
    )
    return cmd;
}

interface classRow extends RowDataPacket {
    id: number,
    teacher_id: number,
    name: string,
}

export async function getClassById(classId: number) {
    const [cmd] = await db.execute<classRow[]>(
        "SELECT id, teacher_id, name FROM classes WHERE id = ?",
        [classId]
    )
    return cmd[0] ?? null;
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