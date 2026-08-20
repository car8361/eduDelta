import { Router } from "express";
import * as controller from "../Controllers/courses.js";
import * as schemes from "../Schemes/courses.js";
import { hasTeacherRole, isOwner } from "../middleware.js";
import {validate} from "../middleware.js";

const router = Router({ mergeParams: true });

router.post("/create",
    validate({body: schemes.bodyScheme }),
    hasTeacherRole(),
    controller.Create
);

router.get("/", controller.Courses);

router.get("/:courseId",
    validate({params: schemes.idParamsScheme}),
    controller.Course
);

router.put("/:courseId",
    validate({body: schemes.bodyScheme, params: schemes.idParamsScheme }),
    isOwner,
    controller.Update
);

router.delete("/:courseId",
    validate({params: schemes.idParamsScheme}),
    isOwner,
    controller.Delete
);

import userCoursesRouter from "./NestedRoutes/user_courses.js";

router.use("/:courseId/enrollments", userCoursesRouter);

export default router;