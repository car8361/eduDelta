import { Router } from "express";
import * as controller from "../Controllers/courses.js";
import * as schemes from "../Schemes/courses.js";
import { hasTeacherRole } from "../middleware.js";
import {validate} from "../middleware.js";

const router = Router();

router.post("/create", validate({body: schemes.createBodyScheme }), hasTeacherRole(),  controller.Create);

export default router;