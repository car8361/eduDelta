import { Request, Response} from "express";
import * as service from "../Services/chapters.js";
import {ApiError} from "../Types/Errors.js";

export async function Create(req: Request, res: Response) {
    const {title, courseId} = req.body;
    await service.CreateChapter(courseId, title);
    return res.status(201).json({message: "Chapter created", ok: true});
}

export async function Remove(req: Request, res: Response) {
    const chapterId = Number(req.params.chapterId);
    const success = await service.RemoveChapter(chapterId);
    return res.status(200).json({message: "Chapter removed", ok: true});
}

export async function GetAll(req: Request, res: Response) {
    const userId = Number(req.session.userId);
    const courseId = Number(req.query.courseId);
    const chapters = await service.GetChaptersByCourseId(courseId, userId);
    return res.status(200).json({chapters: chapters, ok: true});
}

export async function GetOne(req: Request, res: Response) {
    const chapterId = Number(req.params.chapterId);
    const userId = Number(req.session.userId);
    const chapter = await service.GetChapterById(chapterId, userId);
    return res.status(200).json({chapter: chapter, ok: true});
}

export async function Update(req: Request, res: Response) {
    const chapterId = Number(req.params.chapterId);
    const { title, content } = req.body;
    const success = await service.UpdateChapter(chapterId, title, content);
    return res.status(200).json({message: "Chapter updated", ok: true});
}