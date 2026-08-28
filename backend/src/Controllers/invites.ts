import { Request, Response, NextFunction} from "express";
import { withTransaction } from "../db.js";
import * as service from "../Services/invites.js";

export async function Create(req: Request, res: Response, next: NextFunction) {
    const {classId, invitedUserId} = req.body;
    const inviteId = await service.create(classId, invitedUserId);
    return res.status(201).json({message: "Invite created", ok: true, insertId: inviteId});
}

export async function getPending(req: Request, res: Response, next: NextFunction) {
    const userId = Number(req.session.userId);
    const cmd = await service.getPending(userId);
    return res.status(200).json({message: "OK", ok: true, pending: cmd});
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
    const memberId = await service.SafeAcceptInvite(userId, classId, inviteId);
    return res.status(200).json({
            message: "OK",
            ok: true,
            id: memberId,
        });
}

export async function Reject(req: Request, res: Response, next: NextFunction) {
    const inviteId = Number(req.params.inviteId);
    await service.reject(inviteId);
    return res.status(200).json({message: "ok", ok: true});
}