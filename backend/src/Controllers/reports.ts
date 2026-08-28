import { Request, Response } from 'express';
import * as service from "../Services/reports.js";

export async function createReport(req: Request, res: Response) {
    const { targetType, targetId, reason, description } = req.body;
    const userId = req.session.userId;
    const reportId = await service.createReport(userId!, targetType, targetId, reason, description);
    return res.status(200).json({message: "OK", ok: true, id: reportId});
}