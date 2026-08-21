import * as service from "../Services/user_courses.js";
import {Request, Response, NextFunction} from "express";

export async function Join(req: Request, res: Response, next: NextFunction) {
    const courseId = Number(req.params.courseId);
    const userId = Number(req.session.userId);
    const insertId = await service.enrollUser(courseId, userId);
    return res.status(200).json({message: "OK", ok: true, id: insertId});
}

export async function Leave(req: Request, res: Response, next: NextFunction) {
    const courseId = Number(req.params.courseId);
    const userId = Number(req.session.userId);
    const removed = await service.unenrollUser(courseId, userId);
    if (!removed) {
        return res.status(404).json({message: "User not enrolled in couse", ok: false});
    }
    return res.status(200).json({message: "OK", ok: true});
}

export async function Count(req: Request, res: Response, next: NextFunction) {
    const courseId = Number(req.params.courseId);
    const userCount = await service.getEnrolledUsersCount(courseId);
    return res.status(200).json({message: "OK", ok: true, count: userCount});
}