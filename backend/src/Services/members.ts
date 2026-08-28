import db from "../db.js";
import {ResultSetHeader, RowDataPacket} from "mysql2";
import {ApiError} from "../Types/Errors.js";

interface membersQuery extends RowDataPacket {
    id: number;
    username: string;
    role: "student" | "teacher";
}

export async function getMembersByClassId(classId: number) {
    const [members] = await db.execute<membersQuery[]>(
        "SELECT u.id, u.username, cm.role FROM class_members cm JOIN users u ON cm.user_id = u.id WHERE cm.class_id = ?",
        [classId]
    )
    return members;
}

export async function deleteMemberFromClass(classId: number, userId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "DELETE FROM class_members WHERE class_id = ? AND user_id = ?",
        [classId, userId]
    )
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Class member not found");
    }
    return;
}

