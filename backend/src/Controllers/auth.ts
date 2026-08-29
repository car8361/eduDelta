import {Request, Response} from 'express';
import config from "../config.js";
import * as service from "../Services/auth.js";
import {regenerateSession, destroySession} from "../Utils/session.js";

export async function Register(req: Request, res: Response) {
    const {username, password} = req.body;
    const id = await service.registerUser(username, password);
    await regenerateSession(req);
    req.log.info({userId: id, ip: req.ip}, "Registration successful");
    req.session.userId = id;
    return res.status(201).json({message: "Registration successful", ok: true});
}

export async function GetUsername(req: Request, res: Response) {
    const { username } = req.body;
    const isAvailable = await service.isUsernameFree(username);
    return res.status(200).json({message: "OK", ok: true, available: isAvailable});
}

export async function Login(req: Request, res: Response) {
    const { username, password } = req.body;
    const userId = await service.authenticateUser(username, password);
    await regenerateSession(req);
    req.log.info({userId: userId, ip: req.ip}, "Login successful");
    req.session.userId = userId;
    return res.status(200).json({message: "Login successful", ok: true});
}

export async function Logout(req: Request, res: Response) {
    await destroySession(req);
    res.clearCookie(config.SS_NAME, { path: "/" });
    return res.status(200).json({ ok: true, message: "Logged out successfully." });
}