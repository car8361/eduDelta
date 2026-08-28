import db, {withTransaction} from "../db.js";
import { PoolConnection } from "mysql2/promise";
import {QueryError, ResultSetHeader, RowDataPacket} from "mysql2";
import {ApiError} from "../Types/Errors.js";

export async function create(classId: number, invitedUserId: number) {
    try {
        const [cmd] = await db.execute<ResultSetHeader>(
            "INSERT INTO class_invites (class_id, invited_user_id) VALUES (?, ?)",
            [classId, invitedUserId]
        );
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;
        if (error.code === "ER_DUP_ENTRY") {
            throw new ApiError(409, "Invite already sent");
        }
        throw err;
    }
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

interface AcceptResult {
    memberId: number;
}

export async function SafeAcceptInvite(userId: number, classId: number, inviteId: number) : Promise<AcceptResult> {
    return await withTransaction(async (conn) : Promise<AcceptResult> => {
            await acceptInvite(inviteId, conn);
            const insertId = await createClassMember(classId, userId, conn);
            return { memberId: insertId };
        }
    );
}

async function acceptInvite(
    inviteId: number,
    conn: PoolConnection | typeof db = db,
) {
    const [cmd] = await conn.execute<ResultSetHeader>(
        "UPDATE class_invites SET status = 'accepted', status_changed_at = CURRENT_TIMESTAMP WHERE id = ? AND status != 'accepted'",
        [inviteId]
    );
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "Invite not found");
    }
    return;
}

async function createClassMember(
    classId: number,
    userId: number,
    conn: PoolConnection | typeof db = db
) {
    try {
        const [cmd] = await conn.execute<ResultSetHeader>(
            "INSERT INTO class_members (class_id, user_id) VALUES (?, ?)",
            [classId, userId]
        );
        return cmd.insertId;
    } catch (err) {
        const error = err as QueryError;
        if (error.code === "ER_DUP_ENTRY") {
            throw new ApiError(409, "User already class member");
        }
        throw err;
    }
}

export async function reject(inviteId: number) {
    const [cmd] = await db.execute<ResultSetHeader>(
        "UPDATE class_invites SET status = 'declined' WHERE id = ?",
        [inviteId]
    );
    if (cmd.affectedRows === 0) {
        throw new ApiError(404, "No invite found");
    }
    return;
}