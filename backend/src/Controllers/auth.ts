import {Request, Response, NextFunction} from 'express';
import config from "../config.js";
import * as service from "../Services/auth.js";

export async function Register(req: Request, res: Response, next: NextFunction ) : Promise<Response | void> {
    try {
        const {username, password, passwordConfirm} = req.body;
        if (!service.compareStrings(password, passwordConfirm)) {
            return res.status(400).json({message: "Passwords don't match"});
        }
        if (await service.findUser(username)) {
            return res.status(409).json({message: "Username already exists"})
        }
        const hashedPassword = await service.hashToPassword(password);
        await service.registerUser(username, hashedPassword);
        const userId = await service.getIdByUsername(username);
        if (userId == null) { throw new Error("User not found after registration"); }
        req.session.userId = userId;
        return res.status(200).json({message: "Registration successful", ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Login(req: Request, res: Response, next: NextFunction ) : Promise<Response | void> {
    try {
        const {username, password} = req.body;
        const loginData = await service.getLoginDataByUsername(username);
        if (!await service.safeCompareHash(password, loginData?.password ?? null)) {
            return res.status(401).json({message: "Incorrect username or password"});
        }
        if (loginData?.id == null) { throw new Error("Invalid id after successful login"); }
        req.session.userId = loginData.id;
        return res.status(200).json({message: "Login successful", ok: true});
    } catch (err) {
        next(err);
    }
}

export async function Logout(req: Request, res: Response, next: NextFunction ) : Promise<Response | void> {
    try {
        req.session.destroy((err) => {
            if (err) {
                return next(err);
            }

            res.clearCookie(config.SS_NAME, {path: "/"});

            return res.status(200).json({ ok: true, message: "Logged out successfully." });
        })
    } catch (err) {
        next(err);
    }
}