import { Request, Response, NextFunction } from "express";
import { withTransaction } from "../db.js";
import * as service from "../Services/courses.js";

export async function Create(req: Request, res: Response) {
    const { title, description } = req.body;
    const userId = Number(req.session.userId);
    const ids = service.SafeCreateCourse(userId, title, description);
    return res.status(201).json({message: "Course created", ok: true, ...ids});
}

export async function Courses(req: Request, res: Response) {
    const cmd = await service.GetCourses();
    return res.status(200).json({courses: cmd, ok: true});
}

export async function Course(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const userId = Number(req.session.userId);
    const cmd = await service.GetCourseById(courseId, userId);
    return res.status(200).json({course: cmd, ok: true});
}

export async function Update(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const { title, description, visibility } = req.body;
    const cmd = await service.UpdateCourse(courseId, title, description, visibility);
    return res.status(200).json({message: "Course updated", ok: true});
}

export async function Delete(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const cmd = await service.DeleteCourse(courseId);
    return res.status(200).json({message: "Course deleted", ok: true});
}

export async function MyCourses(req: Request, res: Response) {
    const userId = Number(req.session.userId);
    const cmd = await service.GetCoursesByUserId(userId);
    return res.status(200).json({courses: cmd, ok: true});
}