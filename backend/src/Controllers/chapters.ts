import { Request, Response} from "express";
import * as service from "../Services/chapters.js";

export async function Create(req: Request, res: Response) {
    const {title, courseId} = req.body;
    await service.CreateChapter(courseId, title);
    return res.status(201).json({message: "Chapter created", ok: true});
}

export async function Remove(req: Request, res: Response) {
    const chapterId = Number(req.params.chapterId);
    const cmd = await service.RemoveChapter(chapterId);
    if (!cmd) {
        return res.status(404).json({message: "Chapter not found", ok: false});
    }
    return res.status(200).json({message: "Chapter removed", ok: true});
}

export async function GetAll(req: Request, res: Response) {
    const userId = Number(req.session.userId);
    const courseId = Number(req.query.courseId);
    const chapters = await service.GetChaptersByCourseId(courseId, userId);
    if (chapters === null) {
        return res.status(403).json({message: "You don't have permissions", ok: false});
    }
    return res.status(200).json({chapters: chapters, ok: true});
}

export async function GetOne(req: Request, res: Response) {
    const chapterId = Number(req.params.chapterId);
    const userId = Number(req.session.userId);
    const cmd = await service.GetChapterById(chapterId, userId);
    if (!cmd) {
        return res.status(404).json({message: "Chapter not found", ok: false});
    }
    return res.status(200).json({chapter: cmd, ok: true});
}

export async function Update(req: Request, res: Response) {
    const chapterId = Number(req.params.chapterId);
    const { title, content } = req.body;
    const cmd = await service.UpdateChapter(chapterId, title, content);
    if (!cmd) {
        return res.status(404).json({message: "Chapter not found", ok: false});
    }
    return res.status(200).json({message: "Chapter updated", ok: true});
}