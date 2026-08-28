import { Router } from "express";
import {validate, isAuthenticated} from "../../../middleware.js";
import * as scheme from "../../../Schemes/user_courses.js";
import * as controller from "../../../Controllers/user_courses.js";
const router = Router({ mergeParams: true });

router.post("/", isAuthenticated(), validate({ params: scheme.courseIdParamsScheme }), controller.Join ); // zápis do kurzu

router.delete("/", isAuthenticated(), validate({ params: scheme.courseIdParamsScheme }), controller.Leave ); // zruší zápis do kurzu

router.get("/", isAuthenticated(), validate({ params: scheme.courseIdParamsScheme }), controller.Count ); //vrátí počet studentů

export default router;

