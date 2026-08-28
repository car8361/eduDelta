import {
    hasCoursePermsByBody,
    hasCoursePermsByChapterParam,
    hasTeacherRole,
    isAuthenticated,
    validate
} from "../../middleware.js";
import * as schemes from "../../Schemes/chapters.js";
import * as controller from "../../Controllers/chapters.js";
import Router from "express";

const router = Router();

router.post("/",
    validate({body: schemes.createBodyScheme }),
    hasCoursePermsByBody("editor"),
    controller.Create
);

router.delete("/:chapterId",
    validate({params: schemes.chapterIdParamsScheme}),
    hasCoursePermsByChapterParam("editor"),
    controller.Remove
);

router.get("/",
    isAuthenticated(),
    validate({ query: schemes.courseIdQueryScheme }),
    controller.GetAll
);

router.get("/:chapterId",
    isAuthenticated(),
    validate({ params: schemes.chapterIdParamsScheme }),
    controller.GetOne
);

router.put("/:chapterId",
    validate({
        params: schemes.chapterIdParamsScheme,
        body: schemes.updateBodyScheme
    }),
    hasCoursePermsByChapterParam("editor"),
    controller.Update
);


export default router;
