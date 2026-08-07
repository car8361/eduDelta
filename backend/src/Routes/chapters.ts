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
    validate({params: schemes.chaptersIdParamsScheme}),
    isOwner(),
    controller.Remove
);

router.get("/",
    validate({ query: schemes.courseIdQueryScheme }),
    controller.GetAll
);

router.get("/:chapterId",
    validate({ params: schemes.chaptersIdParamsScheme }),
    controller.GetOne
);

router.put("/:chapterId",
    validate({
        params: schemes.chaptersIdParamsScheme,
        body: schemes.updateBodyScheme
    }),
    isOwner(),
    controller.Update
);


export default router;
