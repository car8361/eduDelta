import db from "../db.js";
import {ResultSetHeader, RowDataPacket} from "mysql2";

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
    return cmd.affectedRows > 0;
}

