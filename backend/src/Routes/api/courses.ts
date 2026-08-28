import { Router } from "express";
import * as controller from "../../Controllers/courses.js";
import * as schemes from "../../Schemes/courses.js";
import {hasTeacherRole, isAuthenticated, isCourseRole} from "../../middleware.js";
import {validate} from "../../middleware.js";

const router = Router({ mergeParams: true });

router.post("/create",
    validate({body: schemes.postBodyScheme }),
    hasTeacherRole(),
    controller.Create
);

router.get("/", controller.Courses);

router.get("/my", isAuthenticated(), controller.MyCourses);

router.get("/:courseId",
    validate({params: schemes.idParamsScheme}),
    isAuthenticated(),
    controller.Course
);

router.put("/:courseId",
    validate({body: schemes.putBodyScheme, params: schemes.idParamsScheme }),
    isCourseRole("owner"),
    controller.Update
);

router.delete("/:courseId",
    validate({params: schemes.idParamsScheme}),
    isCourseRole("owner"),
    controller.Delete
);

import userCoursesRouter from "./NestedRoutes/user_courses.js";

router.use("/:courseId/enrollments", userCoursesRouter);

export default router;