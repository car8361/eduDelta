import {NextFunction, Request, Response} from "express";
import * as service from "../Services/users.js";

export async function MyCourses(req: Request, res: Response, next: NextFunction) {
    const userId = Number(req.session.userId);
    const courses = await service.getUsersCourses(userId);
    return res.status(200).json({message: "OK", ok: true, courses: courses});
}

export async function Delete(req: Request, res: Response, next: NextFunction) {
    const userId = Number(req.session.userId);
    const success = await service.deleteUser(userId);
    if (success === null) {
        return res.status(404).json({message: "Could not find user", ok: false});
    }
    return res.status(204).json({message: "OK", ok: true, user: success});
}