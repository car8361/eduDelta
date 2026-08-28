import { Router } from "express";
import * as scheme from "../../../Schemes/collaborators.js";
import * as controller from "../../../Controllers/collaborators.js";
import {isCourseRole, validate} from "../../../middleware.js";
const router = Router({mergeParams: true});

router.get("/", validate({params: scheme.courseIdParamsScheme}), isCourseRole("owner"), controller.GetCollaborators);

router.post("/:userId", validate({params: scheme.changeIdParamsScheme}), isCourseRole("owner"), controller.AddCollaborator);

router.patch("/:userId", validate({params: scheme.changeIdParamsScheme, body: scheme.roleBodyScheme}), isCourseRole("owner"), controller.UpdateRole);

router.delete("/:userId", validate({params: scheme.changeIdParamsScheme}), isCourseRole("owner"), controller.RemoveCollaborator);

export default router;