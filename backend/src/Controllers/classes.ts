import {Request, Response, NextFunction} from "express";
import * as service from "../Services/classes.js";

export async function Create(req: Request, res: Response, next: NextFunction) {
    try {
        const teacherId = Number(req.session.userId!);
        const name = req.body.name;
        const cmd = await service.createClass(teacherId, name);
        return res.status(201).json({message: "Class created successfully", ok: true, id: cmd})
    } catch (err) {
        next(err);
    }
}

export async function Classes(req: Request, res: Response, next: NextFunction) {
    try {
        const teacherId = Number(req.session.userId!);
        const cmd = await service.getClassesByTeacherId(teacherId);
        return res.status(200).json({classes: cmd, ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Class(req: Request, res: Response, next: NextFunction) {
    try {
        const classId = Number(req.params.classId!);
        const cmd = await service.getClassById(classId);
        if (!cmd) {
            return res.status(404).json({message: "Class not found", ok: false});
        }
        return res.status(200).json({class: cmd, ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Update(req: Request, res: Response, next: NextFunction) {
    try {
        const classId = Number(req.params.classId!);
        const name = req.body.name!;
        const cmd = await service.updateClass(classId, name);
        if (!cmd) {
            return res.status(404).json({message: "Class not found", ok: false});
        }
        return res.status(200).json({message: "Class updated successfully", ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Delete(req: Request, res: Response, next: NextFunction) {
    try {
        const classId = Number(req.params.classId!);
        const cmd = await service.deleteClass(classId);
        if (!cmd) {
            return res.status(404).json({message: "Class not found", ok: false});
        }
        return res.status(200).json({message: "Class deleted successfully", ok: true});
    } catch (err) {
        next(err);
    }
}