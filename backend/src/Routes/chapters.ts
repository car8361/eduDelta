import {hasTeacherRole, isOwner, validate} from "../middleware.js";
import * as schemes from "../Schemes/chapters.js";
import * as controller from "../Controllers/chapters.js";
import Router from "express";

const router = Router();

router.post("/",
    validate({body: schemes.createBodyScheme }),
    isOwner(),
    controller.Create
);

router.delete("/:chapterId",
    validate({params: schemes.chapterIdParamsScheme}),
    isOwner(),
    controller.Remove
);

router.get("/",
    validate({ query: schemes.courseIdQueryScheme }),
    controller.GetAll
);

router.get("/:chapterId",
    validate({ params: schemes.chapterIdParamsScheme }),
    controller.GetOne
);

router.put("/:chapterId",
    validate({
        params: schemes.chapterIdParamsScheme,
        body: schemes.updateBodyScheme
    }),
    isOwner(),
    controller.Update
);


export default router;
