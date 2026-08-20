import {Request, Response, NextFunction} from "express";
import * as service from "../Services/members.js";

export async function Members(req: Request, res: Response, next: NextFunction) {
    const classId = Number(req.params.classId);
    const members = await service.getMembersByClassId(classId);
    return res.status(200).json({members: members, message: "OK", ok: true});
}

export async function Remove(req: Request, res: Response, next: NextFunction) {
    const classId = Number(req.params.classId);
    const memberId = Number(req.params.memberId);
    const cmd = await service.deleteMemberFromClass(classId, memberId);
    if (cmd === false) {
        return res.status(404).json({message: "No member in class with ID", ok: false});
    }
    return res.status(200).json({message: "OK", ok: true});
}

export async function Leave(req: Request, res: Response, next: NextFunction) {
    const classId = Number(req.params.classId);
    const userId = Number(req.session.userId);
    const cmd = await service.deleteMemberFromClass(classId, userId);
    if (cmd === false) {
        return res.status(404).json({message: "User not in class with requested class ID", ok: false});
    }
    return res.status(200).json({message: "OK", ok: true});
}