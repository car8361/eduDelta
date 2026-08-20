import db from "../db.js";
import { PoolConnection } from "mysql2/promise";
import { ResultSetHeader, RowDataPacket } from "mysql2";

export async function create(classId: number, invitedUserId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "INSERT INTO class_invites (class_id, invited_user_id) VALUES (?, ?)",
        [classId, invitedUserId]
    );
    return cmd.insertId;
}

interface PendingRow extends RowDataPacket {
    id: number;
    class_id: number;
    invited_user_id: number;
    status: string;
    created_at: string;
}

export async function getPending(userId: number) {
    const [cmd] = await db.execute<PendingRow[]>(
        "SELECT id, class_id, invited_user_id, status, created_at FROM class_invites WHERE invited_user_id = ? AND status = 'pending'",
        [userId]
    );
    return cmd;
}

export async function findClassInviteByUser(classId: number, userId: number) {
    const [cmd] = await db.execute<RowDataPacket[]>(
        "SELECT id FROM class_invites WHERE class_id = ? AND invited_user_id = ? AND status = 'pending'",
        [classId, userId]
    );
    return cmd.length > 0
}

export async function acceptInvite(
    inviteId: number,
    conn: PoolConnection | typeof db = db,
) {
    const [cmd] = await conn.execute<ResultSetHeader>(
        "UPDATE class_invites SET status = 'accepted', status_changed_at = CURRENT_TIMESTAMP WHERE id = ?",
        [inviteId]
    );
    return cmd.affectedRows > 0;
}

export async function getClassIdByInviteId(
    inviteId: number,
    conn: PoolConnection | typeof db = db,
) {
    const [cmd] = await conn.execute<RowDataPacket[]>(
        "SELECT class_id FROM class_invites WHERE id = ?",
        [inviteId]
    );
    return (cmd[0]?.class_id as number) ?? null;
}

export async function createClassMember(
    classId: number,
    userId: number,
    conn: PoolConnection | typeof db = db
) {
    const [cmd] = await conn.execute<ResultSetHeader>(
        "INSERT INTO class_members (class_id, user_id) VALUES (?, ?)",
        [classId, userId]
    );
    return cmd.insertId;
}

export async function reject(inviteId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE class_invites SET status = 'declined' WHERE id = ?",
        [inviteId]
    );
    return cmd.affectedRows > 0;
}