import { Router } from "express";
import * as controller from "../../Controllers/auth.js"
import * as schemes from "../../Schemes/auth.js"
import { validate } from "../../middleware.js"

const router = Router();

router.post("/register", validate({body: schemes.registerBodyScheme }),  controller.Register);

router.post("/login", validate({body: schemes.loginBodyScheme }),  controller.Login);

router.post("/logout", controller.Logout);

export default router;