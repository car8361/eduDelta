import { Request, Response, NextFunction} from "express";
import { withTransaction } from "../db.js";
import * as service from "../Services/invites.js";

export async function Create(req: Request, res: Response, next: NextFunction) {
    try {
        const {classId, invitedUserId} = req.body;

        const invite = await service.findClassInviteByUser(classId, invitedUserId);
        if (invite) {
            return res.status(409).json({message: "User already invited", ok: false})
        }
        const cmd = await service.create(classId, invitedUserId);

        return res.status(200).json({message: "Invite created", ok: true, insertId: cmd});
    } catch (err) {
        next(err);
    }
}

export async function getPending(req: Request, res: Response, next: NextFunction) {
    try {
        const userId = Number(req.session.userId);
        const cmd = await service.getPending(userId);
        return res.status(200).json({message: "ok", ok: true, pending: cmd});
    } catch (err) {
        next(err);
    }
}

export async function Accept(req: Request, res: Response, next: NextFunction) {
    try {
        const inviteId = Number(req.params.inviteId);
        const userId = Number(req.session.userId);

        const insertId = await withTransaction(async (conn) => {
                const classId = await service.getClassIdByInviteId(inviteId);
                if (!classId) {
                    return res.status(404).json({message: "Invalid invite ID", ok: false});
                }

                await service.acceptInvite(inviteId, conn);
                const cmd = await service.createClassMember(classId, userId, conn);
                return cmd
            }
        );
        return res.status(200).json({message: "ok", ok: true, insertId: insertId});
    } catch (err) {
        next(err);
    }
}

export async function Reject(req: Request, res: Response, next: NextFunction) {
    try {
        const inviteId = Number(req.params.inviteId);
        const cmd = await service.reject(inviteId);
        if (!cmd) {
            return res.status(404).json({message: "No invite found", ok: false});
        }
        return res.status(200).json({message: "ok", ok: true});
    } catch (err) {
        next(err);
    }
}