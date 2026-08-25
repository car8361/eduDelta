import { Request, Response, NextFunction } from "express";
import { withTransaction } from "../db.js";
import * as service from "../Services/courses.js";

interface ApiResult<T = undefined> {
    status: number;
    message: string;
    ok: boolean;
    data?: T;
}

export async function Create(req: Request, res: Response) {
    const { title, description } = req.body;
    const userId = Number(req.session.userId);
    const t = await withTransaction(async (conn) : Promise<ApiResult<{insertId?: number}>> => {
        const cId = await service.CreateCourse(userId, title, description);
        if (cId === null) {
            return { status: 409, message: "Invalid creator ID", ok: false }
        }
        const uId = await service.CreateOwner(userId, cId);
        if (uId === null) {
            return { status: 409, message: "Invalid creator ID", ok: false }
        }
        return { status: 201, message: "Course created", ok: true, data: { insertId: cId } }
    })
    const course = await service.CreateCourse(Number(req.session.userId), title, description);
    return res.status(201).json({message: "Course created", ok: true, id: course});
}

export async function Courses(req: Request, res: Response) {
    const cmd = await service.GetCourses();
    return res.status(200).json({courses: cmd, ok: true});
}

export async function Course(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const userId = Number(req.session.userId);
    const cmd = await service.GetCourseById(courseId, userId);
    if (cmd === null) {
        return res.status(404).json({message: "Course not found", ok: false });
    }
    return res.status(200).json({course: cmd, ok: true});
}

export async function Update(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const { title, description, visibility } = req.body;
    const cmd = await service.UpdateCourse(courseId, title, description, visibility);
    if (!cmd) {
        return res.status(404).json({message: "Course not found", ok: false});
    }
    return res.status(200).json({message: "Course updated", ok: true});
}

export async function Delete(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const cmd = await service.DeleteCourse(courseId);
    if (!cmd) {
        return res.status(404).json({message: "Course not found", ok: false});
    }
    return res.status(200).json({message: "Course deleted", ok: true});
}

export async function MyCourses(req: Request, res: Response) {
    const userId = Number(req.session.userId);
    const cmd = await service.GetCoursesByUserId(userId);
    return res.status(200).json({courses: cmd, ok: true});
}