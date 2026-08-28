import db from "../db.js";
import {QueryError, ResultSetHeader, RowDataPacket} from "mysql2";
import {ApiError} from "../Types/Errors.js";

interface collaboratorsRow extends RowDataPacket {
    id: number;
    username: string;
    role: "owner" | "editor" | "tester";
    assigned_at: string;
}

export async function getCollaborators(courseId: number) {
    const [cmd] = await db.execute<collaboratorsRow[]>(
        "SELECT u.id, u.username, c.role, c.assigned_at FROM course_collaborators c JOIN users u ON c.user_id = u.id WHERE c.course_id = ?",
        [courseId]
    )
    return cmd;
}

export async function addCollaborator(courseId: number, userId: number) {
    try {
        const [cmd] = await db.execute<ResultSetHeader>(
            "INSERT INTO course_collaborators (course_id, user_id) VALUES (?, ?)",
            [courseId, userId]
        )
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;

        if (error.code === "ER_DUP_ENTRY") {
            throw new ApiError(409, "User is already collaborator");
        }

        throw err;
    }
}

export async function updateCollaborator(courseId: number, userId: number, role: string) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE course_collaborators SET role = ? WHERE course_id = ? AND user_id = ?",
        [role, courseId, userId]
    );
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "User is not a collaborator of the course");
    }
    return;
}

export async function removeCollaborator(courseId: number, userId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM course_collaborators WHERE course_id = ? AND user_id = ?",
        [courseId, userId]
    )
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "User is not a collaborator of the course");
    }
    return;
}