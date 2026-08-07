import {NextFunction, Request, Response} from "express";
import * as service from "../Services/chapters.js";

export async function Create(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const {title, courseId} = req.body;
        await service.CreateChapter(courseId, title);
        return res.status(200).json({message: "Chapter created", ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Remove(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const chapterId = Number(req.params.chapterId);
        const cmd = await service.RemoveChapter(chapterId);
        if (!cmd) {
            return res.status(404).json({message: "Chapter not found", ok: false});
        }
        return res.status(200).json({message: "Chapter removed", ok: true});
    } catch (err) {
        next(err);
    }
}

export async function GetAll(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const courseId = Number(req.query.courseId);
        const cmd = await service.GetChaptersByCourseId(courseId);
        if (!cmd) {
            return res.status(404).json({message: "No chapters found", ok: false});
        }
        return res.status(200).json({chapters: cmd, ok: true});
    } catch (err) {
        next(err);
    }
}

export async function GetOne(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const chapterId = Number(req.params.chapterId);
        const cmd = await service.GetChapterById(chapterId);
        if (!cmd) {
            return res.status(404).json({message: "Chapter not found", ok: false});
        }
        return res.status(200).json({chapter: cmd, ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Update(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const chapterId = Number(req.params.chapterId);
        const { title, content } = req.body;
        const cmd = await service.UpdateChapter(chapterId, title, content);
        if (!cmd) {
            return res.status(404).json({message: "Chapter not found", ok: false});
        }
        return res.status(200).json({message: "Chapter updated", ok: true});
    } catch (err) {
        next(err);
    }
}