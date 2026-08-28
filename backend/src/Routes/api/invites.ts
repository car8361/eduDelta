import { Router  } from "express";
import { validate, isClassTeacher, isAuthenticated, isInvited } from "../../middleware.js";
import * as schemes from "../../Schemes/invites.js";
import * as controller from "../../Controllers/invites.js";

const router = Router();

router.post("/", validate({body: schemes.createBodyScheme}), isClassTeacher(), controller.Create) ;//pending

router.get("/pending", isAuthenticated(), controller.getPending);

router.post("/:inviteId/accept", validate({params: schemes.idParamsScheme}), isInvited(), controller.Accept);

router.post("/:inviteId/reject", validate({params: schemes.idParamsScheme}), isInvited(), controller.Reject);

export default router;