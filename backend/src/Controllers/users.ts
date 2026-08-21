import {NextFunction, Request, Response} from "express";
import * as service from "../Services/users.js";

export async function MyCourses(req: Request, res: Response, next: NextFunction) {
    const userId = Number(req.session.userId);
    const courses = await service.getUsersCourses(userId);
    return res.status(200).json({message: "OK", ok: true, courses: courses});
}