export {};

declare module 'express-session' {
    interface SessionData {
        userId: number;
    }
}

declare global {
    namespace Express {
        interface Request {
            invite?: { classId: number };
        }
    }
}