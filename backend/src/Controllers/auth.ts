import {Request, Response, NextFunction} from 'express';
import config from "../config.js";
import * as service from "../Services/auth.js";
import { authenticateUser } from "../Utils/crypto.js";
import {regenerateSession, destroySession} from "../Utils/session.js";

export async function Register(req: Request, res: Response) {
    const {username, password} = req.body;
    const id = await service.registerUser(username, password);
    if (id === null) {
        return res.status(409).json({message: "Username already exists"});
    }
    await regenerateSession(req);
    req.session.userId = id;
    return res.status(201).json({message: "Registration successful", ok: true});
}

export async function Login(req: Request, res: Response) {
    const { username, password } = req.body;

    const userId = await authenticateUser(username, password);
    if (!userId) {
        return res.status(401).json({ message: "Incorrect username or password" });
    }
    await regenerateSession(req);
    req.session.userId = userId;
    return res.status(200).json({message: "Login successful", ok: true});
}

export async function Logout(req: Request, res: Response) {
    await destroySession(req);
    res.clearCookie(config.SS_NAME, { path: "/" });
    return res.status(200).json({ ok: true, message: "Logged out successfully." });
}