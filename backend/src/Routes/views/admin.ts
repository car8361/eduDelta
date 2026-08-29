import { Router, Request, Response } from "express";
import { isUserRole } from "../../middleware.js";
import path from "path";

const router = Router();
router.use(isUserRole("admin"));

router.get("/",
    (req: Request, res: Response) =>
        res.sendFile(path.resolve('public/admin.html'))
);

export default router;

