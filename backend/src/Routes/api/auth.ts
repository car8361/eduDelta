import { Router } from "express";
import * as controller from "../../Controllers/auth.js"
import * as schemes from "../../Schemes/auth.js"
import { validate } from "../../middleware.js"
import { authLimiter } from "../../rateLimit.js";

const router = Router();

router.post("/register", authLimiter, validate({body: schemes.registerBodyScheme }),  controller.Register);

router.post("/username", validate({body: schemes.usernameBodyScheme}), controller.GetUsername);

router.post("/login", authLimiter, validate({body: schemes.loginBodyScheme }),  controller.Login);

router.post("/logout", controller.Logout);

export default router;