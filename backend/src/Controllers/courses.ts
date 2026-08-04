import { Request, Response, NextFunction } from "express";
import * as service from "../Services/courses.js";

export async function Create(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const { title, description } = req.body;
        const course = await service.CreateCourse(Number(req.session.id), title, description);
        if (!course.ok) {
            return res.status(500).json({message: course.message});
        }
        return res.status(200).json({message: "Course created", ok: true});
    } catch (err) {
        next(err)
    }
}