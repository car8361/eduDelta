import {hasTeacherRole, validate} from "../middleware.js";
import * as schemes from "../Schemes/chapters.js";
import * as controller from "../Controllers/chapters.js";
import router from "./courses.js";

router.post("/:courseId/chapters/create", validate({body: schemes.createBodyScheme }), hasTeacherRole(), controller.Create);

router.delete("/:courseId/chapters/remove", hasTeacherRole(), controller.Remove);
