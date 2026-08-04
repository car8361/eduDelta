import { Router } from "express";
import * as controller from "../Controllers/auth.js"
import * as schemes from "../Schemes/auth.js"
import { validate } from "../middleware.js"

const router = Router();

router.post("/register", validate(schemes.registerScheme),  controller.Register);

router.post("/login", validate(schemes.loginScheme),  controller.Login);

router.post("/logout", controller.Logout);

export default router;