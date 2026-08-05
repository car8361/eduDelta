import {NextFunction, Request, Response} from "express";
import * as service from "../Services/chapters.js";

export async function Create(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {
    try {
        const {courseId} = req.params;
        if (!courseId) {
            return res.status(400).json({message: "Invalid courseId"});
        }
        const {title} = req.body;
        await service.createChapter(Number(courseId), title);
        return res.status(200).json({message: "Chapter created", ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Remove(req: Request, res: Response, next: NextFunction) : Promise<Response | void> {

}