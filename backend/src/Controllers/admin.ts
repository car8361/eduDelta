import { Request, Response } from "express";
import * as service from "../Services/admin.js";
import * as scheme from "../Schemes/admin.js";

export async function getUsers(req: Request, res: Response) {
    const { username, role } = scheme.userQueryScheme.parse(req.query);
    const users = await service.findByUsername(username, role);
    return res.status(200).json({message: "OK", ok: true, users});
}

export async function deleteUser(req: Request, res: Response) {
    const userId = Number(req.params.userId);
    const adminId = Number(req.session.userId);
    await service.deleteUser(adminId, userId);
    return res.status(200).json({message: "OK", ok: true});
}

export async function getCourses(req: Request, res: Response) {
    const { title } = scheme.courseQueryScheme.parse(req.query);
    const courses = await service.getCourses(title);
    return res.status(200).json({message: "OK", ok: true, courses})
}

export async function deleteCourse(req: Request, res: Response) {
    const courseId = Number(req.params.courseId);
    await service.deleteCourse(courseId);
    return res.status(200).json({message: "OK", ok: true});
}

export async function getReports(req: Request, res: Response) {
    const { status } = scheme.reportsQueryScheme.parse(req.query);
    const latestReports = await service.getReports(status);
    return res.status(200).json({message: "OK", ok: true, reports: latestReports});
}

export async function getReportDetail(req: Request, res: Response) {
    const reportId = Number(req.params.reportId);
    const report =  await service.getReportDetails(reportId);
    return res.status(200).json({message: "OK", ok: true, details: report});
}

export async function updateReport(req: Request, res: Response) {
    const reportId = Number(req.params.reportId);
    const { status, note } = scheme.updateReportScheme.parse(req.body);
    await service.updateReport(reportId, status, note);
    return res.status(200).json({message: "OK", ok: true});
}