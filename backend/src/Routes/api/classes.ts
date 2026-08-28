import { Router } from "express";
import {hasTeacherRole, isAuthenticated, isClassTeacher, validate} from "../../middleware.js";
import * as controller from "../../Controllers/classes.js";;
import * as schemes from "../../Schemes/classes.js";

const router = Router({mergeParams: true});

router.post("/",
    hasTeacherRole(),
    validate({body: schemes.classNameScheme}),
    controller.Create
); //vytvoření nové třídy

router.get("/", hasTeacherRole(), controller.Classes) //seznam všech tříd učitele

router.get("/:classId",
    isAuthenticated(),
    validate({params: schemes.idParamsScheme}),
    controller.Class
); //detail třídy

router.put("/:classId",
    validate({params: schemes.idParamsScheme, body: schemes.classNameScheme}),
    isClassTeacher(),
    controller.Update
); //úprava názvu

router.delete("/:classId",
    validate({params: schemes.idParamsScheme}),
    isClassTeacher(),
    controller.Delete
); //smazání třídy

import membersRouter from "./NestedRoutes/members.js";

router.use("/:classId/members", membersRouter);

export default router;