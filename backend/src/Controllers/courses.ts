import { Request, Response, NextFunction } from "express";
import * as service from "../Services/courses.js";

export async function Create(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const { title, description } = req.body;
        const course = await service.CreateCourse(Number(req.session.userId), title, description);
        return res.status(201).json({message: "Course created", ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Courses(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const cmd = await service.GetCourses();
        return res.status(200).json({courses: cmd, ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Course(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const courseId = Number(req.params.courseId);
        const cmd = await service.GetCourseById(courseId);
        if (!cmd) {
            return res.status(404).json({message: "Course not found", ok: false });
        }
        return res.status(200).json({course: cmd, ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Update(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const courseId = Number(req.params.courseId);
        const { title, description } = req.body;
        const cmd = await service.UpdateCourseInfo(courseId, title, description);
        if (!cmd) {
            return res.status(404).json({message: "Course not found", ok: false});
        }
        return res.status(200).json({message: "Course updated", ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Delete(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const courseId = Number(req.params.courseId);
        const cmd = await service.DeleteCourse(courseId);
        if (!cmd) {
            return res.status(404).json({message: "Course not found", ok: false});
        }
        return res.status(200).json({message: "Course deleted", ok: true});
    } catch (err) {
        next(err);
    }
}