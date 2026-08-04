import { Router } from "express";
import * as controller from "../Controllers/courses.js";
import * as schemes from "../Schemes/courses.js";
import {validate} from "../middleware.js";

const router = Router();

router.post("/create", validate(schemes.createScheme), controller.Create);

export default router;