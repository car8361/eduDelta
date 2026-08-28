import { Router } from "express";
import { isClassMember, isClassTeacher, isAuthenticated, validate} from "../../../middleware.js";
import * as controller from "../../../Controllers/members.js";
import * as schemes from "../../../Schemes/members.js";

const router = Router({ mergeParams: true });

router.get("/", validate({params: schemes.classIdParamsScheme}), isClassMember(), controller.Members);

router.delete("/:memberId", validate({params: schemes.removeParamsScheme}), isClassTeacher(), controller.Remove);

router.post("/leave", validate({params: schemes.classIdParamsScheme}), isAuthenticated(), controller.Leave);

export default router;