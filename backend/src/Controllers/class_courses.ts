import {Request, Response} from "express";
import * as service from "../Services/class_courses.js";

export async function GetCourses(req: Request, res: Response) {
    const classId = Number(req.params.classId);
    const courses = await service.getCoursesByClassId(classId);
    return res.status(200).json({message: "OK", ok: true, courses: courses});
}

export async function AddCourse(req: Request, res: Response) {
    const classId = Number(req.params.classId);
    const courseId = Number(req.params.courseId);
    const userId = Number(req.params.userId);
    const insertId = await service.addCourse(classId, courseId, userId);
    return res.status(200).json({message: "OK", ok: true, id: insertId});
}

export async function DeleteCourse(req: Request, res: Response) {
    const classId = Number(req.params.classId);
    const courseId = Number(req.params.courseId);
    const deleted = await service.deleteCourse(classId, courseId);
    return res.status(200).json({message: "OK", ok: true});
}