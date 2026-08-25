import { Request, Response } from "express";
import * as service from "../Services/collaborators.js";

export async function GetCollaborators(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const collaborators = await service.getCollaborators(courseId);
    if (collaborators.length === 0 || !collaborators[0]) {
        return res.status(404).json({message: "No collaborators found.", ok: false});
    }
    return res.status(200).json({message: "OK", ok: true, collaborators: collaborators});
}

export async function AddCollaborator(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const userId = Number(req.params.userId);
    const insertId = await service.addCollaborator(courseId, userId);
    if (insertId === null) {
        return res.status(409).json({message: "User already collaborator", ok: false});
    }
    return res.status(200).json({message: "OK", ok: true, id: insertId});
}

export async function UpdateRole(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const userId = Number(req.params.userId);
    const role = req.body.role;
    const success = await service.updateCollaborator(courseId, userId, role);
    if (!success) {
        return res.status(404).json({message: "Collaborator not found", ok: false});
    }
    return res.status(200).json({message: "OK", ok: true});
}

export async function RemoveCollaborator(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    const userId = Number(req.params.userId);
    const success = await service.removeCollaborator(courseId, userId);
    if (!success) {
        return res.status(404).json({message: "Collaborator not found", ok: false});
    }
    return res.status(200).json({message: "OK", ok: true});
}