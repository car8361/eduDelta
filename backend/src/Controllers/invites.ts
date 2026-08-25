import { Request, Response, NextFunction} from "express";
import { withTransaction } from "../db.js";
import * as service from "../Services/invites.js";

export async function Create(req: Request, res: Response, next: NextFunction) {
    const {classId, invitedUserId} = req.body;
    const inviteId = await service.create(classId, invitedUserId);
    if (inviteId === null) {
        return res.status(409).json({message: "Invite already exists", ok: false});
    }
    return res.status(201).json({message: "Invite created", ok: true, insertId: inviteId});
}

export async function getPending(req: Request, res: Response, next: NextFunction) {
    const userId = Number(req.session.userId);
    const cmd = await service.getPending(userId);
    return res.status(200).json({message: "ok", ok: true, pending: cmd});
}

interface ApiResult<T = undefined> {
    status: number;
    message: string;
    ok: boolean;
    data?: T;
}

export async function Accept(req: Request, res: Response, next: NextFunction) {
    const inviteId = Number(req.params.inviteId);
    const userId = Number(req.session.userId);
    const classId = Number(req.invite!.classId);

    const t = await withTransaction(async (conn) : Promise<ApiResult<{insertId: number}>> => {
        const accepted = await service.acceptInvite(inviteId, conn);
        if (!accepted) {
            return {status: 409, message: "Invite already accepted or not found", ok: false};
        }
        const insertId = await service.createClassMember(classId, userId, conn);
        if (insertId === null) {
            return {status: 400, message: "User already in class", ok: false};
        }
        return {status: 200, message: "OK", ok: true, data: {insertId: insertId}};
    }
    );
    return res
        .status(t.status)
        .json({
            message: t.message,
            ok: t.ok,
            ...t.data,
        });
}

export async function Reject(req: Request, res: Response, next: NextFunction) {
    const inviteId = Number(req.params.inviteId);
    const cmd = await service.reject(inviteId);
    if (!cmd) {
        return res.status(404).json({message: "No invite found", ok: false});
    }
    return res.status(200).json({message: "ok", ok: true});
}