import {Request, Response} from "express";
import { destroySession } from "../Utils/session.js";
import * as service from "../Services/users.js";

export async function MyCourses(req: Request, res: Response) {
    const userId = Number(req.session.userId);
    const courses = await service.getUsersCourses(userId);
    return res.status(200).json({message: "OK", ok: true, courses: courses});
}

export async function Delete(req: Request, res: Response) {
    const userId = Number(req.session.userId);
    const success = await service.deleteUser(userId);
    req.log.info({userId: userId, ip: req.ip}, "Account deleted successfully");
    await destroySession(req);
    return res.status(200).json({message: "OK", ok: true, user: success});
}